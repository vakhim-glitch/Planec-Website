import { defineConfig, loadEnv } from 'vite';
import vue from '@vitejs/plugin-vue';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  INTERNAL_SALES_GROUP_NAME,
  formatInternalSalesOrderSummaryHtml,
  formatInternalSalesTelegramHtml,
  formatInternalSalesVatRequestHtml,
  isValidTelegramGroupChatId,
  maskTelegramChatId,
  matchInternalSalesChatFromUpdates,
  validateOrderDispatchPayload,
  validateVatRequestPayload,
} from './src/utils/telegramGroupDispatch.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WORKSPACE_ROOT = path.resolve(__dirname, '..');
const BACKEND_ROOT = path.resolve(WORKSPACE_ROOT, 'Backend');

function resolveMapsServerKey(mode = 'development') {
  const frontendEnv = loadEnv(mode, __dirname, '');
  const rootEnv = loadEnv(mode, WORKSPACE_ROOT, '');
  return (
    process.env.VITE_GOOGLE_MAPS_API_KEY ||
    frontendEnv.VITE_GOOGLE_MAPS_API_KEY ||
    rootEnv.VITE_GOOGLE_MAPS_API_KEY ||
    process.env.GOOGLE_MAPS_API_KEY ||
    frontendEnv.GOOGLE_MAPS_API_KEY ||
    rootEnv.GOOGLE_MAPS_API_KEY ||
    ''
  ).trim();
}

function sendJson(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
  });
  res.end(JSON.stringify(payload));
}

const TELEGRAM_MAX_BODY_BYTES = 64 * 1024;
const TELEGRAM_RATE_WINDOW_MS = 60 * 1000;
const TELEGRAM_RATE_MAX_REQUESTS = 20;
const TELEGRAM_MAX_CAPTION_LENGTH = 1024;
const TELEGRAM_MAX_PHOTO_BYTES = 10 * 1024 * 1024;
const telegramRateBuckets = new Map();
let discoveredTelegramChat = { chatId: '', title: '', checkedAt: 0 };

function resolveLocalProductImagePath(imageUrl) {
  let raw = String(imageUrl || '').trim();
  if (!raw || raw.startsWith('data:')) return '';
  if (/^https?:\/\//i.test(raw)) {
    const parsed = new URL(raw);
    raw = parsed.pathname;
  }
  let relative = raw.replace(/^\/+/, '');
  if (relative.startsWith('storage/')) relative = relative.slice('storage/'.length);
  else if (relative.includes('/assets/')) relative = `assets/${relative.slice(relative.indexOf('/assets/') + '/assets/'.length)}`;
  if (!relative || relative.includes('..')) return '';
  const bases = [
    path.join(BACKEND_ROOT, 'storage', 'app', 'public'),
    path.join(__dirname, 'public'),
    path.join(BACKEND_ROOT, 'public'),
  ];
  for (const base of bases) {
    const candidate = path.join(base, ...relative.split('/'));
    try {
      const stat = fs.statSync(candidate);
      if (stat.isFile() && stat.size > 0 && stat.size <= TELEGRAM_MAX_PHOTO_BYTES) {
        return candidate;
      }
    } catch {
      continue;
    }
  }
  return '';
}

function resolveOrderPhotoPaths(items = []) {
  const paths = [];
  for (const item of Array.isArray(items) ? items.slice(0, 10) : []) {
    const candidate = item?.imageUrl || item?.image_url || item?.image;
    const resolved = resolveLocalProductImagePath(candidate);
    if (resolved && !paths.includes(resolved)) paths.push(resolved);
    if (paths.length >= 3) break;
  }
  return paths;
}

async function sendTelegramText(botToken, chatId, htmlMessage, disablePreview = true) {
  const tgRes = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text: htmlMessage,
      parse_mode: 'HTML',
      disable_web_page_preview: disablePreview,
    }),
    signal: AbortSignal.timeout(8000),
  });
  const tgData = await tgRes.json().catch(() => null);
  return {
    ok: Boolean(tgRes.ok && tgData?.ok),
    messageId: String(tgData?.result?.message_id || ''),
    description: String(tgData?.description || `Telegram API returned HTTP ${tgRes.status}`),
    status: tgRes.status,
  };
}

async function sendTelegramPhoto(botToken, chatId, photoPath, captionHtml = '') {
  const ext = path.extname(photoPath).toLowerCase();
  const mimeTypes = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif' };
  const mimeType = mimeTypes[ext];
  if (!mimeType) return { ok: false, description: 'Unsupported product image type.' };
  const formData = new FormData();
  formData.append('chat_id', chatId);
  formData.append('caption', String(captionHtml || '').slice(0, TELEGRAM_MAX_CAPTION_LENGTH));
  formData.append('parse_mode', 'HTML');
  formData.append('disable_web_page_preview', 'true');
  formData.append('photo', new Blob([fs.readFileSync(photoPath)], { type: mimeType }), path.basename(photoPath));
  const tgRes = await fetch(`https://api.telegram.org/bot${botToken}/sendPhoto`, {
    method: 'POST',
    body: formData,
    signal: AbortSignal.timeout(12000),
  });
  const tgData = await tgRes.json().catch(() => null);
  return {
    ok: Boolean(tgRes.ok && tgData?.ok),
    messageId: String(tgData?.result?.message_id || ''),
    description: String(tgData?.description || `Telegram API returned HTTP ${tgRes.status}`),
    status: tgRes.status,
  };
}

function resolveTelegramServerConfig(mode = 'development') {
  const rootEnv = loadEnv(mode, WORKSPACE_ROOT, '');
  const backendEnv = loadEnv(mode, BACKEND_ROOT, '');
  const pick = (key, fallback = '') =>
    String(process.env[key] || rootEnv[key] || backendEnv[key] || fallback).trim();

  const botToken = pick('TELEGRAM_BOT_TOKEN');
  const explicitGroupId = pick('TELEGRAM_INTERNAL_GROUP_ID') || pick('TELEGRAM_CHAT_ID');
  const groupName = pick('TELEGRAM_GROUP_NAME', INTERNAL_SALES_GROUP_NAME) || INTERNAL_SALES_GROUP_NAME;
  const botUsername = pick('TELEGRAM_BOT_USERNAME', '@PLANEC_Cambodia_Bot');

  return {
    botToken,
    explicitGroupId,
    groupName,
    botUsername,
  };
}

function checkTelegramRateLimit(req) {
  const ip =
    String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'local')
      .split(',')[0]
      .trim() || 'local';
  const now = Date.now();
  const entry = telegramRateBuckets.get(ip);
  if (!entry || now - entry.windowStart > TELEGRAM_RATE_WINDOW_MS) {
    telegramRateBuckets.set(ip, { windowStart: now, count: 1 });
    return true;
  }
  if (entry.count >= TELEGRAM_RATE_MAX_REQUESTS) {
    return false;
  }
  entry.count += 1;
  return true;
}

function readJsonRequestBody(req, maxBytes = TELEGRAM_MAX_BODY_BYTES) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8').trim();
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });
    req.on('error', () => reject(new Error('READ_ERROR')));
  });
}

async function resolveInternalSalesChatId(config) {
  if (isValidTelegramGroupChatId(config.explicitGroupId)) {
    return { chatId: config.explicitGroupId, source: 'env', title: config.groupName };
  }

  const now = Date.now();
  if (discoveredTelegramChat.chatId && now - discoveredTelegramChat.checkedAt < 60000) {
    return {
      chatId: discoveredTelegramChat.chatId,
      source: 'discovered',
      title: discoveredTelegramChat.title || config.groupName,
    };
  }

  if (!config.botToken) {
    return { chatId: '', source: 'none', error: 'missing_bot_token' };
  }

  try {
    const res = await fetch(`https://api.telegram.org/bot${config.botToken}/getUpdates?limit=50`, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(5500),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.ok) {
      const desc = String(data?.description || `HTTP ${res.status}`);
      const reason = res.status === 401 || /unauthorized/i.test(desc) ? 'invalid_bot_token' : 'telegram_api_error';
      return { chatId: '', source: 'none', error: reason, description: desc };
    }
    const found = matchInternalSalesChatFromUpdates(data.result || [], config.groupName);
    if (found?.id) {
      discoveredTelegramChat = { chatId: found.id, title: found.title || config.groupName, checkedAt: now };
      return { chatId: found.id, source: 'discovered', title: found.title || config.groupName };
    }
    return { chatId: '', source: 'none', error: 'missing_group_chat_id' };
  } catch {
    return { chatId: '', source: 'none', error: 'network_error' };
  }
}

async function handleTelegramGroupRoute(req, res, envMode) {
  const parsed = new URL(req.url || '/', 'http://localhost');
  const pathname = parsed.pathname;

  if (
    pathname !== '/api/telegram/send-order' &&
    pathname !== '/api/telegram/send-vat-request' &&
    pathname !== '/api/telegram/status'
  ) {
    return false;
  }

  const config = resolveTelegramServerConfig(envMode);

  if (pathname === '/api/telegram/status') {
    if (req.method !== 'GET') {
      sendJson(res, 405, { ok: false, error: 'Method not allowed.' });
      return true;
    }
    const hasValidGroupId = isValidTelegramGroupChatId(config.explicitGroupId);
    sendJson(res, 200, {
      ok: true,
      configured: Boolean(config.botToken && hasValidGroupId),
      hasBotToken: Boolean(config.botToken),
      hasValidGroupChatId: hasValidGroupId,
      chatIdMasked: hasValidGroupId ? maskTelegramChatId(config.explicitGroupId) : '',
      groupName: config.groupName,
      botUsername: config.botUsername,
    });
    return true;
  }

  if (req.method !== 'POST') {
    sendJson(res, 405, { ok: false, error: 'Method not allowed. Use POST.' });
    return true;
  }

  if (!checkTelegramRateLimit(req)) {
    sendJson(res, 429, {
      ok: false,
      delivered: false,
      reason: 'rate_limited',
      detail: 'Too many requests. Please wait a moment before submitting again.',
    });
    return true;
  }

  let body;
  try {
    body = await readJsonRequestBody(req);
  } catch (err) {
    const code = err?.message === 'PAYLOAD_TOO_LARGE' ? 413 : 400;
    sendJson(res, code, {
      ok: false,
      delivered: false,
      reason: err?.message === 'PAYLOAD_TOO_LARGE' ? 'payload_too_large' : 'invalid_json',
      detail: err?.message === 'PAYLOAD_TOO_LARGE' ? 'Order payload exceeds maximum size.' : 'Invalid JSON payload.',
    });
    return true;
  }

  const isVatRequest = pathname === '/api/telegram/send-vat-request';
  const validated = isVatRequest ? validateVatRequestPayload(body) : validateOrderDispatchPayload(body);
  if (!validated.ok) {
    sendJson(res, 400, {
      ok: false,
      delivered: false,
      reason: 'validation_error',
      detail: validated.error,
    });
    return true;
  }

  const htmlMessage = isVatRequest
    ? formatInternalSalesVatRequestHtml(validated.data, config.groupName)
    : formatInternalSalesTelegramHtml(validated.data, config.groupName);

  if (!config.botToken) {
    sendJson(res, 200, {
      ok: true,
      delivered: false,
      status: 'pending_config',
      reason: 'missing_bot_token',
      detail: 'TELEGRAM_BOT_TOKEN is not configured on the server.',
    });
    return true;
  }

  const chatResolution = await resolveInternalSalesChatId(config);
  if (!chatResolution.chatId) {
    const reason = chatResolution.error || 'missing_group_chat_id';
    const detail =
      reason === 'invalid_bot_token'
        ? 'Server TELEGRAM_BOT_TOKEN was rejected by Telegram (401 Unauthorized). Update TELEGRAM_BOT_TOKEN with a valid BotFather token.'
        : 'Group Chat ID for PLANEC | Internal Sales & Orders is not configured yet. Add the bot to the group and set TELEGRAM_INTERNAL_GROUP_ID (negative numeric ID).';
    sendJson(res, 200, {
      ok: true,
      delivered: false,
      status: 'pending_config',
      reason,
      detail,
    });
    return true;
  }

  try {
    const photoPaths = isVatRequest
      ? []
      : resolveOrderPhotoPaths([...(validated.data.items || []), ...(Array.isArray(body?.items) ? body.items : [])]);
    let result;

    if (photoPaths.length === 0) {
      result = await sendTelegramText(config.botToken, chatResolution.chatId, htmlMessage);
    } else {
      const fullTooLong = htmlMessage.length > TELEGRAM_MAX_CAPTION_LENGTH;
      const caption = fullTooLong
        ? formatInternalSalesOrderSummaryHtml(validated.data)
        : htmlMessage;
      result = await sendTelegramPhoto(config.botToken, chatResolution.chatId, photoPaths[0], caption);
      if (!result.ok) {
        result = await sendTelegramText(config.botToken, chatResolution.chatId, htmlMessage);
      } else {
        for (const extraPhoto of photoPaths.slice(1)) {
          await sendTelegramPhoto(config.botToken, chatResolution.chatId, extraPhoto, '');
        }
        if (fullTooLong) {
          const details = await sendTelegramText(config.botToken, chatResolution.chatId, htmlMessage);
          if (!details.ok) {
            result = details;
          }
        }
      }
    }

    if (result.ok) {
      sendJson(res, 200, {
        ok: true,
        delivered: true,
        status: 'sent',
        photoSent: photoPaths.length > 0,
        telegramMessageId: result.messageId,
        chatIdMasked: maskTelegramChatId(chatResolution.chatId),
        detail: isVatRequest
          ? 'VAT (10%) request delivered automatically to internal sales staff.'
          : 'Order notification with product image(s) delivered automatically to internal sales staff.',
      });
      return true;
    }

    const apiDesc = result.description || `Telegram API returned HTTP ${result.status}`;
    const reason =
      result.status === 401 || /unauthorized/i.test(apiDesc)
        ? 'invalid_bot_token'
        : /chat not found|bot was kicked|not enough rights|forbidden/i.test(apiDesc)
          ? 'bot_not_in_group'
          : 'telegram_api_error';
    sendJson(res, 200, {
      ok: true,
      delivered: false,
      status: 'failed',
      reason,
      chatIdMasked: maskTelegramChatId(chatResolution.chatId),
      detail: apiDesc,
    });
    return true;
  } catch {
    sendJson(res, 200, {
      ok: true,
      delivered: false,
      status: 'failed',
      reason: 'network_error',
      detail: 'Unable to reach Telegram Bot API right now.',
    });
    return true;
  }
}

const GMP_SOLUTION_ID = 'gmp_mcp_codeassist_v1_aistudio';

function extractPublicClientIp(req) {
  const forwarded = String(req.headers['x-forwarded-for'] || req.headers['x-real-ip'] || '').trim();
  const candidates = forwarded
    .split(',')
    .map((s) => s.trim().replace(/^::ffff:/, ''))
    .filter(Boolean);
  const isPrivate = (ip) =>
    !ip ||
    ip === '127.0.0.1' ||
    ip === '::1' ||
    ip.startsWith('10.') ||
    ip.startsWith('192.168.') ||
    ip.startsWith('169.254.') ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(ip) ||
    ip.startsWith('fc') ||
    ip.startsWith('fd') ||
    ip.startsWith('fe80');
  return candidates.find((ip) => !isPrivate(ip)) || '';
}

async function handleGoogleMapsProxy(req, res, apiKey) {
  const parsed = new URL(req.url || '/', 'http://localhost');
  const pathname = parsed.pathname;

  if (
    pathname !== '/api/maps/geocode' &&
    pathname !== '/api/maps/reverse-geocode' &&
    pathname !== '/api/maps/geolocate' &&
    pathname !== '/api/maps/cambodia-address'
  ) {
    return false;
  }

  if (pathname === '/api/maps/cambodia-address') {
    const lat = Number(parsed.searchParams.get('lat'));
    const lng = Number(parsed.searchParams.get('lng'));
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      sendJson(res, 400, { ok: false, error: 'Valid lat and lng query parameters are required.' });
      return true;
    }
    try {
      const nomUrl = `https://nominatim.openstreetmap.org/reverse?format=json&addressdetails=1&zoom=18&lat=${encodeURIComponent(
        lat
      )}&lon=${encodeURIComponent(lng)}`;
      const upstream = await fetch(nomUrl, {
        headers: {
          Accept: 'application/json',
          'Accept-Language': 'en',
          'User-Agent': 'PLANEC-Portal/1.0 (sale@planec.com.kh)',
        },
        signal: AbortSignal.timeout(5500),
      });
      const row = await upstream.json().catch(() => null);
      if (upstream.ok && row?.address) {
        sendJson(res, 200, {
          ok: true,
          address: row.address,
          displayName: row.display_name || '',
        });
        return true;
      }
      sendJson(res, 200, { ok: false, error: 'No administrative address found.' });
      return true;
    } catch {
      sendJson(res, 502, { ok: false, error: 'Unable to reach administrative address lookup.' });
      return true;
    }
  }

  if (pathname === '/api/maps/geolocate') {
    // 1. Prefer real end-user client IP from reverse proxy headers (e.g., Cloud Run x-forwarded-for)
    const clientIp = extractPublicClientIp(req);
    if (clientIp) {
      try {
        const ipRes = await fetch(`https://ipwho.is/${encodeURIComponent(clientIp)}`, {
          headers: { Accept: 'application/json' },
          signal: AbortSignal.timeout(4500),
        });
        const ipData = await ipRes.json().catch(() => null);
        if (
          ipRes.ok &&
          ipData?.success !== false &&
          Number.isFinite(Number(ipData?.latitude)) &&
          Number.isFinite(Number(ipData?.longitude))
        ) {
          sendJson(res, 200, {
            ok: true,
            lat: Math.round(Number(ipData.latitude) * 1000000) / 1000000,
            lng: Math.round(Number(ipData.longitude) * 1000000) / 1000000,
            accuracy: 3500,
            city: ipData.city || '',
            region: ipData.region || '',
            country: ipData.country || '',
            source: 'client_ip',
          });
          return true;
        }
      } catch {
        // Fall through to Google Maps Geolocation API
      }
    }

    // 2. Google Maps Platform Geolocation API (HTTPS POST with considerIp: true)
    if (apiKey) {
      try {
        const geoRes = await fetch(
          `https://www.googleapis.com/geolocation/v1/geolocate?key=${encodeURIComponent(apiKey)}`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-Goog-Maps-Solution-ID': GMP_SOLUTION_ID,
            },
            body: JSON.stringify({ considerIp: true }),
            signal: AbortSignal.timeout(5500),
          }
        );
        const geoData = await geoRes.json().catch(() => ({}));
        if (
          geoRes.status === 429 ||
          geoData?.error?.status === 'RESOURCE_EXHAUSTED' ||
          geoData?.error?.errors?.some((e) => e?.reason === 'dailyLimitExceeded' || e?.reason === 'userRateLimitExceeded')
        ) {
          sendJson(res, 429, {
            ok: false,
            status: 'RESOURCE_EXHAUSTED',
            error: { status: 'RESOURCE_EXHAUSTED', message: geoData?.error?.message || 'Quota exceeded' },
          });
          return true;
        }
        if (
          geoRes.ok &&
          Number.isFinite(Number(geoData?.location?.lat)) &&
          Number.isFinite(Number(geoData?.location?.lng))
        ) {
          sendJson(res, 200, {
            ok: true,
            lat: Math.round(Number(geoData.location.lat) * 1000000) / 1000000,
            lng: Math.round(Number(geoData.location.lng) * 1000000) / 1000000,
            accuracy: Number(geoData.accuracy) || 5000,
            source: 'google_geolocation',
          });
          return true;
        }
      } catch {
        // Fall through to public network IP fallback
      }
    }

    // 3. Secondary network IP lookup when running locally without client x-forwarded-for
    try {
      const ipRes = await fetch('https://ipwho.is/', {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(4500),
      });
      const ipData = await ipRes.json().catch(() => null);
      if (
        ipRes.ok &&
        ipData?.success !== false &&
        Number.isFinite(Number(ipData?.latitude)) &&
        Number.isFinite(Number(ipData?.longitude))
      ) {
        sendJson(res, 200, {
          ok: true,
          lat: Math.round(Number(ipData.latitude) * 1000000) / 1000000,
          lng: Math.round(Number(ipData.longitude) * 1000000) / 1000000,
          accuracy: 5000,
          city: ipData.city || '',
          region: ipData.region || '',
          country: ipData.country || '',
          source: 'network_ip',
        });
        return true;
      }
    } catch {
      // Fall through cleanly
    }

    sendJson(res, 200, {
      ok: false,
      error: 'Unable to detect network location automatically.',
    });
    return true;
  }

  if (!apiKey) {
    sendJson(res, 503, { ok: false, error: 'Google Maps API key is not configured.' });
    return true;
  }

  try {
    let targetUrl = '';
    if (pathname === '/api/maps/geocode') {
      const address = (parsed.searchParams.get('address') || '').trim();
      if (!address) {
        sendJson(res, 400, { ok: false, error: 'Address query is required.' });
        return true;
      }
      targetUrl = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
        address
      )}&region=kh&language=en&key=${encodeURIComponent(apiKey)}`;
    } else {
      const lat = Number(parsed.searchParams.get('lat'));
      const lng = Number(parsed.searchParams.get('lng'));
      if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
        sendJson(res, 400, { ok: false, error: 'Valid lat and lng query parameters are required.' });
        return true;
      }
      targetUrl = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${encodeURIComponent(
        `${lat},${lng}`
      )}&language=en&key=${encodeURIComponent(apiKey)}`;
    }

    const upstream = await fetch(targetUrl, {
      headers: {
        Accept: 'application/json',
        'X-Goog-Maps-Solution-ID': GMP_SOLUTION_ID,
      },
      signal: AbortSignal.timeout(6000),
    });
    const data = await upstream.json().catch(() => ({}));

    if (upstream.status === 429 || data?.status === 'OVER_QUERY_LIMIT' || data?.status === 'OVER_DAILY_LIMIT') {
      sendJson(res, 429, {
        ok: false,
        status: data?.status || 'RESOURCE_EXHAUSTED',
        error: { status: 'RESOURCE_EXHAUSTED', message: data?.error_message || 'Quota exceeded' },
      });
      return true;
    }

    if (data?.status === 'OK' && Array.isArray(data.results) && data.results.length > 0) {
      const stripPlus = (text = '') =>
        String(text || '')
          .trim()
          .replace(/^[A-Z0-9]{4,8}\+[A-Z0-9]{2,3}\s*,?\s*/i, '')
          .trim();
      const nonPlusResult =
        data.results.find((r) => Array.isArray(r.types) && !r.types.includes('plus_code')) ||
        data.results[0];
      const best = data.results[0];
      const loc = best?.geometry?.location || nonPlusResult?.geometry?.location;
      const cleanedAddress =
        stripPlus(nonPlusResult?.formatted_address) || stripPlus(best?.formatted_address) || '';
      sendJson(res, 200, {
        ok: true,
        status: 'OK',
        formattedAddress: cleanedAddress,
        placeId: nonPlusResult?.place_id || best?.place_id || '',
        lat: Number(loc?.lat),
        lng: Number(loc?.lng),
      });
      return true;
    }

    sendJson(res, 200, {
      ok: false,
      status: data?.status || 'ZERO_RESULTS',
      error: data?.error_message || 'No matching location found.',
    });
    return true;
  } catch {
    sendJson(res, 502, { ok: false, error: 'Unable to reach Google Geocoding service.' });
    return true;
  }
}

function planecApiHealthGuard(mode = 'development') {
  const TARGET = 'http://127.0.0.1:8000';
  let cached = { checkedAt: 0, online: false, payload: null };
  const TTL_MS = 4000;

  async function probeLaravelHealth() {
    const now = Date.now();
    if (now - cached.checkedAt < TTL_MS) {
      return cached;
    }
    try {
      const res = await fetch(`${TARGET}/api/health`, {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(1200),
      });
      if (res.ok) {
        const data = await res.json().catch(() => null);
        if (
          data &&
          data.status === 'ok' &&
          String(data.service || '').toUpperCase().includes('PLANEC')
        ) {
          cached = { checkedAt: now, online: true, payload: data };
          return cached;
        }
      }
    } catch {
      // Laravel backend not running on 127.0.0.1:8000
    }
    cached = { checkedAt: now, online: false, payload: null };
    return cached;
  }

  function attachApiMiddleware(server, envMode) {
    server.middlewares.use(async (req, res, next) => {
      const url = String(req.url || '');
      if (!url.startsWith('/api')) {
        return next();
      }
      if (url.startsWith('/api/maps/')) {
        const handled = await handleGoogleMapsProxy(req, res, resolveMapsServerKey(envMode));
        if (handled) return;
      }
      if (url.startsWith('/api/telegram/')) {
        const handled = await handleTelegramGroupRoute(req, res, envMode);
        if (handled) return;
      }
      const status = await probeLaravelHealth();
      if (url === '/api/health' || url.startsWith('/api/health?')) {
        sendJson(
          res,
          200,
          status.online && status.payload
            ? status.payload
            : { status: 'offline', offline: true }
        );
        return;
      }
      if (!status.online) {
        sendJson(res, 503, {
          offline: true,
          message: 'PLANEC API server is currently offline.',
        });
        return;
      }
      return next();
    });
  }

  return {
    name: 'planec-api-health-guard',
    configureServer(server) {
      attachApiMiddleware(server, mode);
    },
    configurePreviewServer(server) {
      attachApiMiddleware(server, 'production');
    },
  };
}

export default defineConfig(({ mode }) => {
  const frontendEnv = loadEnv(mode, __dirname, 'VITE_');
  const rootEnv = loadEnv(mode, WORKSPACE_ROOT, 'VITE_');
  const resolvedMapsKey =
    frontendEnv.VITE_GOOGLE_MAPS_API_KEY ||
    rootEnv.VITE_GOOGLE_MAPS_API_KEY ||
    process.env.VITE_GOOGLE_MAPS_API_KEY ||
    '';

  return {
    root: __dirname,
    envDir: __dirname,
    define:
      !frontendEnv.VITE_GOOGLE_MAPS_API_KEY && resolvedMapsKey
        ? { 'import.meta.env.VITE_GOOGLE_MAPS_API_KEY': JSON.stringify(resolvedMapsKey) }
        : undefined,
    plugins: [vue(), tailwindcss(), planecApiHealthGuard(mode)],
    publicDir: path.resolve(__dirname, './public'),
    resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3000,
    host: '0.0.0.0',
    strictPort: true,
    allowedHosts: true,
    hmr: process.env.DISABLE_HMR !== 'true',
    watch: {
      ignored: ['**/Backend/**', '**/dist/**'],
    },
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
        configure(proxy) {
          proxy.on('error', (_err, req, res) => {
            if (!res || res.headersSent) return;
            const url = String(req?.url || '');
            if (url === '/api/health' || url.startsWith('/api/health?')) {
              res.writeHead(200, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify({ status: 'offline', offline: true }));
              return;
            }
            res.writeHead(503, { 'Content-Type': 'application/json' });
            res.end(
              JSON.stringify({
                offline: true,
                message: 'PLANEC API server is currently offline.',
              })
            );
          });
        },
      },
    },
  },
  preview: {
    port: 3000,
    host: '0.0.0.0',
    allowedHosts: true,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
    },
  },
  };
});
