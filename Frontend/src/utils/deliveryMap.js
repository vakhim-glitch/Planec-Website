// Pure delivery map, coordinate validation, Google Maps & reverse-geocoding helpers

export const DEFAULT_DELIVERY_COORDS = {
  lat: 11.5067,
  lng: 104.8878,
  zoom: 14,
};

export const DEFAULT_DELIVERY_ADDRESS =
  'Phum Thmey, Sangkat Dangkao, Khan Dangkao, Phnom Penh, 120501, Cambodia';

export const CAMBODIA_KNOWN_LOCATIONS = [
  {
    keywords: ['chamkadong', 'dangkao', 'planec', 'b28', 'phum thmey'],
    lat: 11.5067,
    lng: 104.8878,
    label: 'Phum Thmey, Sangkat Dangkao, Khan Dangkao, Phnom Penh, 120501, Cambodia',
  },
  {
    keywords: ['phnom penh', 'daun penh', 'wat phnom', 'central'],
    lat: 11.5564,
    lng: 104.9282,
    label: 'Sangkat Wat Phnom, Khan Daun Penh, Phnom Penh, 120211, Cambodia',
  },
  {
    keywords: ['bkk1', 'bkk', 'boeung keng kang', 'boeng keng kang', 'chamkar mon'],
    lat: 11.5515,
    lng: 104.9255,
    label: 'Sangkat Boeng Keng Kang Ti Muoy, Khan Boeng Keng Kang, Phnom Penh, 120102, Cambodia',
  },
  {
    keywords: ['tuol kork', 'toul kork', 'tk'],
    lat: 11.5761,
    lng: 104.8981,
    label: 'Sangkat Boeng Kak Ti Muoy, Khan Tuol Kork, Phnom Penh, 120407, Cambodia',
  },
  {
    keywords: ['sen sok', 'aeon 2', 'aeon2', 'phnom penh thmey', 'kouk khleang'],
    lat: 11.573039,
    lng: 104.857807,
    label: 'Phum Dei Thmei, Sangkat Kouk Khleang, Khan Sen Sok, Phnom Penh, 120806, Cambodia',
  },
  {
    keywords: ['chroy changvar', 'chrouy changvar'],
    lat: 11.5882,
    lng: 104.9384,
    label: 'Sangkat Chroy Changvar, Khan Chroy Changvar, Phnom Penh, 121001, Cambodia',
  },
  {
    keywords: ['meanchey', 'stung meanchey', 'stueng meanchey'],
    lat: 11.5356,
    lng: 104.8926,
    label: 'Sangkat Stueng Meanchey, Khan Meanchey, Phnom Penh, 120602, Cambodia',
  },
  {
    keywords: ['por sen chey', 'pochentong', 'airport'],
    lat: 11.5466,
    lng: 104.8441,
    label: 'Sangkat Kakab, Khan Por Sen Chey, Phnom Penh, 120906, Cambodia',
  },
  {
    keywords: ['takhmao', 'ta khmau', 'kandal'],
    lat: 11.4833,
    lng: 104.95,
    label: 'Sangkat Ta Khmau, Krong Ta Khmau, Kandal, 082501, Cambodia',
  },
  {
    keywords: ['siem reap', 'angkor'],
    lat: 13.3633,
    lng: 103.8564,
    label: 'Sangkat Svay Dangkum, Krong Siem Reap, Siem Reap, 171202, Cambodia',
  },
  {
    keywords: ['sihanoukville', 'preah sihanouk', 'kampong som'],
    lat: 10.6253,
    lng: 103.5234,
    label: 'Sangkat Buon, Krong Preah Sihanouk, Preah Sihanouk, 180104, Cambodia',
  },
  {
    keywords: ['battambang'],
    lat: 13.0957,
    lng: 103.2022,
    label: 'Sangkat Svay Pao, Krong Battambang, Battambang, 021401, Cambodia',
  },
  {
    keywords: ['poipet', 'banteay meanchey'],
    lat: 13.6581,
    lng: 102.5637,
    label: 'Sangkat Poipet, Krong Poipet, Banteay Meanchey, 010702, Cambodia',
  },
  {
    keywords: ['kampong cham'],
    lat: 11.9934,
    lng: 105.4635,
    label: 'Sangkat Kampong Cham, Krong Kampong Cham, Kampong Cham, 030502, Cambodia',
  },
];

export function notifyGmpQuotaExceeded() {
  if (typeof window !== 'undefined' && typeof CustomEvent !== 'undefined') {
    window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
  }
}

export function isQuotaExceededError(errOrPayload, httpStatus = 0) {
  if (httpStatus === 429) return true;
  const statusStr = String(
    errOrPayload?.error?.status || errOrPayload?.status || errOrPayload?.code || ''
  ).toUpperCase();
  const msg = String(errOrPayload?.message || errOrPayload?.error?.message || errOrPayload || '');
  return (
    statusStr === 'RESOURCE_EXHAUSTED' ||
    statusStr === 'OVER_QUERY_LIMIT' ||
    statusStr === 'OVER_DAILY_LIMIT' ||
    /OVER_QUERY_LIMIT|RESOURCE_EXHAUSTED|OverQuotaMapError|QuotaExceededError/i.test(msg)
  );
}

export function parseCoordinates(latRaw, lngRaw) {
  const latStr = String(latRaw ?? '').trim();
  const lngStr = String(lngRaw ?? '').trim();
  if (!latStr || !lngStr) {
    return { ok: false, error: 'Please enter both Latitude and Longitude values.' };
  }
  const lat = Number(latStr);
  const lng = Number(lngStr);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return { ok: false, error: 'Coordinates must be valid numbers (e.g. 11.5564, 104.9282).' };
  }
  if (lat < -90 || lat > 90) {
    return { ok: false, error: 'Latitude must be between -90 and 90.' };
  }
  if (lng < -180 || lng > 180) {
    return { ok: false, error: 'Longitude must be between -180 and 180.' };
  }
  return {
    ok: true,
    lat: Math.round(lat * 1000000) / 1000000,
    lng: Math.round(lng * 1000000) / 1000000,
  };
}

/**
 * Extracts exact latitude/longitude from plain coordinates ("11.5564, 104.9282")
 * or pasted Google Maps URLs (@lat,lng, ?q=lat,lng, ?query=lat,lng, ll=lat,lng, !3dLAT!4dLNG).
 */
export function parseGoogleMapsUrlOrCoords(raw = '') {
  const clean = String(raw || '').trim();
  if (!clean) return null;

  const patterns = [
    /^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/,
    /!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/,
    /@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/,
    /[?&](?:q|query|ll)=(-?\d+(?:\.\d+)?)(?:%2C|,)\s*(-?\d+(?:\.\d+)?)/i,
  ];

  for (const regex of patterns) {
    const match = clean.match(regex);
    if (match) {
      const parsed = parseCoordinates(match[1], match[2]);
      if (parsed.ok) {
        return { lat: parsed.lat, lng: parsed.lng };
      }
    }
  }
  return null;
}

/**
 * Resolves the initial value for the checkout "Company / Organization" field.
 * Uses the signed-in user's saved company if present; otherwise leaves blank
 * so the user enters their own company name (or "N-user" if they have no company).
 */
export function resolveDefaultCompanyValue(user) {
  const saved = String(user?.company || '').trim();
  return saved;
}

export function computeOsmBoundingBox(lat, lng, zoom = 13) {
  const safeLat = Number.isFinite(Number(lat)) ? Number(lat) : DEFAULT_DELIVERY_COORDS.lat;
  const safeLng = Number.isFinite(Number(lng)) ? Number(lng) : DEFAULT_DELIVERY_COORDS.lng;
  const clampedZoom = Math.min(18, Math.max(8, Number(zoom) || 13));
  const deltaLng = 0.055 * Math.pow(2, 13 - clampedZoom);
  const deltaLat = deltaLng * 0.62;
  return {
    minLng: +(safeLng - deltaLng).toFixed(6),
    minLat: +(safeLat - deltaLat).toFixed(6),
    maxLng: +(safeLng + deltaLng).toFixed(6),
    maxLat: +(safeLat + deltaLat).toFixed(6),
  };
}

export function buildOsmEmbedUrl(lat, lng, zoom = 13) {
  const safeLat = Number.isFinite(Number(lat)) ? Number(lat) : DEFAULT_DELIVERY_COORDS.lat;
  const safeLng = Number.isFinite(Number(lng)) ? Number(lng) : DEFAULT_DELIVERY_COORDS.lng;
  const box = computeOsmBoundingBox(safeLat, safeLng, zoom);
  const bbox = `${box.minLng},${box.minLat},${box.maxLng},${box.maxLat}`;
  return `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(
    bbox
  )}&layer=mapnik&marker=${encodeURIComponent(`${safeLat},${safeLng}`)}`;
}

export function buildGoogleMapsUrl(lat, lng, fallbackAddress = '') {
  if (Number.isFinite(Number(lat)) && Number.isFinite(Number(lng))) {
    const q = `${Number(lat).toFixed(6)},${Number(lng).toFixed(6)}`;
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
  }
  const query = String(fallbackAddress || 'Phnom Penh, Cambodia').trim();
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function matchLocalCambodiaLocation(query = '') {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return null;

  const coordMatch = q.match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);
  if (coordMatch) {
    const parsed = parseCoordinates(coordMatch[1], coordMatch[2]);
    if (parsed.ok) {
      return { lat: parsed.lat, lng: parsed.lng, label: `${parsed.lat}, ${parsed.lng}`, source: 'coords' };
    }
  }

  for (const loc of CAMBODIA_KNOWN_LOCATIONS) {
    if (loc.keywords.some((kw) => q.includes(kw))) {
      return { lat: loc.lat, lng: loc.lng, label: loc.label, source: 'preset' };
    }
  }
  return null;
}

export function findNearestCambodiaLocation(lat, lng) {
  const safeLat = Number(lat);
  const safeLng = Number(lng);
  if (!Number.isFinite(safeLat) || !Number.isFinite(safeLng)) return null;
  let nearest = null;
  let bestDist = Infinity;
  for (const loc of CAMBODIA_KNOWN_LOCATIONS) {
    const dLat = safeLat - loc.lat;
    const dLng = safeLng - loc.lng;
    const distSq = dLat * dLat + dLng * dLng;
    if (distSq < bestDist) {
      bestDist = distSq;
      nearest = loc;
    }
  }
  // Within ~15km radius (0.14 deg)
  if (nearest && Math.sqrt(bestDist) <= 0.14) {
    return nearest;
  }
  return null;
}

export function isCambodiaCoordinates(lat, lng) {
  const nLat = Number(lat);
  const nLng = Number(lng);
  return Number.isFinite(nLat) && Number.isFinite(nLng) && nLat >= 9.9 && nLat <= 14.8 && nLng >= 102.2 && nLng <= 107.7;
}

export function stripPlusCodeFromAddress(raw = '') {
  return String(raw || '')
    .trim()
    .replace(/^[A-Z0-9]{4,8}\+[A-Z0-9]{2,3}\s*,?\s*/i, '')
    .trim();
}

export function isStructuredCambodiaAddress(raw = '') {
  const text = String(raw || '').trim();
  if (!text) return false;
  if (/^[A-Z0-9]{4,8}\+[A-Z0-9]{2,3}\b/i.test(text)) return false;
  const hasAdmin = /\b(Sangkat|Khan|Krong|Khum|Srok|Phum)\b/i.test(text);
  const hasPostcode = /\b\d{6}\b/.test(text);
  const hasCountry = /\bCambodia\b/i.test(text);
  return hasAdmin && hasPostcode && hasCountry;
}

function pushUniquePart(parts, value) {
  const clean = String(value || '').trim();
  if (!clean) return;
  const lower = clean.toLowerCase();
  if (!parts.some((p) => p.toLowerCase() === lower)) {
    parts.push(clean);
  }
}

export function formatReverseGeocodedLabel(addressObj = {}, fallbackDisplayName = '') {
  const parts = [];
  const country = String(addressObj.country || '').trim();
  const isCambodia =
    String(addressObj.country_code || '').toLowerCase() === 'kh' || /cambodia/i.test(country);

  const houseNumber = String(addressObj.house_number || '').trim();
  const road = String(addressObj.road || addressObj.street || '').trim();
  const hamlet = String(
    addressObj.hamlet || addressObj.neighbourhood || addressObj.quarter || ''
  ).trim();
  const sangkat = String(
    addressObj.village || addressObj.suburb || addressObj.city_district || ''
  ).trim();
  const district = String(
    addressObj.town || addressObj.county || addressObj.municipality || addressObj.district || ''
  ).trim();
  const city = String(addressObj.city || addressObj.state || addressObj.province || '').trim();
  const postcode = String(addressObj.postcode || '').trim();

  if (isCambodia) {
    // Include house + street only when an explicit house number exists, or if no Phum/Sangkat hierarchy exists
    if (houseNumber) {
      pushUniquePart(parts, [houseNumber, road].filter(Boolean).join(' '));
    } else if (!hamlet && !sangkat && road) {
      pushUniquePart(parts, road);
    }

    pushUniquePart(parts, hamlet);
    pushUniquePart(parts, sangkat);
    pushUniquePart(parts, district);
    pushUniquePart(parts, city);
    pushUniquePart(parts, postcode);
    pushUniquePart(parts, country || 'Cambodia');
  } else {
    const houseRoad = [houseNumber, road].filter(Boolean).join(' ').trim();
    pushUniquePart(parts, houseRoad);
    pushUniquePart(parts, hamlet || sangkat);
    if (hamlet && sangkat) pushUniquePart(parts, sangkat);
    pushUniquePart(parts, district);
    pushUniquePart(parts, city);
    pushUniquePart(parts, postcode);
    pushUniquePart(parts, country);
  }

  const built = parts.filter(Boolean).join(', ').trim();
  if (built) return built;
  return stripPlusCodeFromAddress(fallbackDisplayName);
}

/**
 * Forward geocode: Google Maps Geocoding API (via server proxy, avoiding CORS) -> Nominatim -> Cambodia lookup.
 */
export async function geocodeDeliveryAddress(query = '') {
  const clean = String(query || '').trim();
  if (!clean) {
    return { ok: false, error: 'Enter an address or place name to locate on the map.' };
  }

  // Direct "lat, lng" or pasted Google Maps link
  const parsedDirect = parseGoogleMapsUrlOrCoords(clean);
  if (parsedDirect) {
    const rev = await reverseGeocodeCoordinates(parsedDirect.lat, parsedDirect.lng);
    return {
      ok: true,
      lat: parsedDirect.lat,
      lng: parsedDirect.lng,
      displayName: rev.ok ? rev.address : `${parsedDirect.lat}, ${parsedDirect.lng}`,
      source: 'coords',
    };
  }

  // 1. Server-side Google Maps Geocoding API proxy (avoids browser CORS trap)
  if (typeof window !== 'undefined') {
    try {
      const res = await fetch(`/api/maps/geocode?address=${encodeURIComponent(clean)}`, {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(5500),
      });
      const data = await res.json().catch(() => null);
      if (isQuotaExceededError(data, res.status)) {
        notifyGmpQuotaExceeded();
      } else if (res.ok && data?.ok && Number.isFinite(Number(data.lat)) && Number.isFinite(Number(data.lng))) {
        return {
          ok: true,
          lat: Math.round(Number(data.lat) * 1000000) / 1000000,
          lng: Math.round(Number(data.lng) * 1000000) / 1000000,
          displayName: data.formattedAddress || clean,
          placeId: data.placeId || '',
          source: 'google_geocoding',
        };
      }
    } catch {
      // Fall through cleanly
    }
  }

  // 2. Fallback: OpenStreetMap Nominatim
  const localMatch = matchLocalCambodiaLocation(clean);
  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=1&q=${encodeURIComponent(
      clean
    )}`;
    const res = await fetch(url, {
      headers: { Accept: 'application/json', 'Accept-Language': 'en' },
      signal: AbortSignal.timeout(4500),
    });
    if (res.ok) {
      const rows = await res.json();
      if (Array.isArray(rows) && rows.length > 0) {
        const parsed = parseCoordinates(rows[0].lat, rows[0].lon);
        if (parsed.ok) {
          return {
            ok: true,
            lat: parsed.lat,
            lng: parsed.lng,
            displayName: formatReverseGeocodedLabel(rows[0].address, rows[0].display_name) || clean,
            source: 'nominatim',
          };
        }
      }
    }
  } catch {
    // Fall back to local Cambodia lookup below
  }

  if (localMatch) {
    return {
      ok: true,
      lat: localMatch.lat,
      lng: localMatch.lng,
      displayName: localMatch.label,
      source: localMatch.source,
    };
  }

  return {
    ok: false,
    error: 'Address not found automatically. Try a district name (e.g. Sen Sok, BKK1, Dangkao) or click directly on the map.',
  };
}

async function fetchGoogleReverseGeocode(lat, lng) {
  if (typeof window === 'undefined') return null;
  try {
    const res = await fetch(
      `/api/maps/reverse-geocode?lat=${encodeURIComponent(lat)}&lng=${encodeURIComponent(lng)}`,
      {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(5500),
      }
    );
    const data = await res.json().catch(() => null);
    if (isQuotaExceededError(data, res.status)) {
      notifyGmpQuotaExceeded();
      return null;
    }
    if (res.ok && data?.ok && data.formattedAddress) {
      const cleaned = stripPlusCodeFromAddress(data.formattedAddress);
      if (cleaned) {
        return {
          ok: true,
          lat,
          lng,
          address: cleaned,
          placeId: data.placeId || '',
          source: 'google_geocoding',
        };
      }
    }
  } catch {
    // Fall through cleanly
  }
  return null;
}

async function fetchNominatimReverseGeocode(lat, lng) {
  if (typeof window !== 'undefined') {
    try {
      const res = await fetch(
        `/api/maps/cambodia-address?lat=${encodeURIComponent(lat)}&lng=${encodeURIComponent(lng)}`,
        {
          headers: { Accept: 'application/json' },
          signal: AbortSignal.timeout(5500),
        }
      );
      if (res.ok) {
        const data = await res.json().catch(() => null);
        if (data?.ok && data.address) {
          const label = formatReverseGeocodedLabel(data.address, data.displayName);
          if (label) {
            return {
              ok: true,
              lat,
              lng,
              address: label,
              source: 'cambodia_admin',
            };
          }
        }
      }
    } catch {
      // Fall through cleanly
    }
    return null;
  }

  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&addressdetails=1&zoom=18&lat=${encodeURIComponent(
      lat
    )}&lon=${encodeURIComponent(lng)}`;
    const res = await fetch(url, {
      headers: { Accept: 'application/json', 'Accept-Language': 'en' },
      signal: AbortSignal.timeout(5000),
    });
    if (res.ok) {
      const row = await res.json();
      const label = formatReverseGeocodedLabel(row?.address, row?.display_name);
      if (label) {
        return {
          ok: true,
          lat,
          lng,
          address: label,
          source: 'nominatim',
        };
      }
    }
  } catch {
    // Fall through cleanly
  }
  return null;
}

/**
 * Reverse geocode coordinates into a clean structured administrative address:
 * - In Cambodia: Phum, Sangkat, Khan, City/Province, 6-digit Postal Code, Cambodia
 *   (e.g. "Phum Thmey, Sangkat Dangkao, Khan Dangkao, Phnom Penh, 120501, Cambodia")
 * - Outside Cambodia: Google Maps Geocoding API (Plus Codes stripped) -> Nominatim
 */
export async function reverseGeocodeCoordinates(latRaw, lngRaw) {
  const parsed = parseCoordinates(latRaw, lngRaw);
  if (!parsed.ok) {
    return { ok: false, error: parsed.error };
  }

  const inCambodia = isCambodiaCoordinates(parsed.lat, parsed.lng);

  if (inCambodia) {
    // 1. Official Cambodian administrative hierarchy (Phum, Sangkat, Khan, City, Postcode, Cambodia)
    const nom = await fetchNominatimReverseGeocode(parsed.lat, parsed.lng);
    if (nom?.ok && nom.address) {
      return nom;
    }
    // 2. Fallback to server-proxied Google Maps Reverse Geocoding (Plus Codes stripped)
    const gmp = await fetchGoogleReverseGeocode(parsed.lat, parsed.lng);
    if (gmp?.ok && gmp.address) {
      return gmp;
    }
  } else {
    // 1. Server-side Google Maps Reverse Geocoding proxy
    const gmp = await fetchGoogleReverseGeocode(parsed.lat, parsed.lng);
    if (gmp?.ok && gmp.address) {
      return gmp;
    }
    // 2. Nominatim Reverse Geocoding fallback
    const nom = await fetchNominatimReverseGeocode(parsed.lat, parsed.lng);
    if (nom?.ok && nom.address) {
      return nom;
    }
  }

  // 3. Nearest Cambodia district fallback
  const nearest = findNearestCambodiaLocation(parsed.lat, parsed.lng);
  if (nearest) {
    return {
      ok: true,
      lat: parsed.lat,
      lng: parsed.lng,
      address: nearest.label,
      source: 'preset_nearest',
    };
  }

  return {
    ok: true,
    lat: parsed.lat,
    lng: parsed.lng,
    address: `Location Pin (${parsed.lat.toFixed(6)}, ${parsed.lng.toFixed(6)})`,
    source: 'coords_only',
  };
}

export function formatDeliveryAddressWithCoords(address, lat, lng) {
  const cleanAddress = String(address || '').trim() || 'Phnom Penh, Cambodia';
  if (!Number.isFinite(Number(lat)) || !Number.isFinite(Number(lng))) {
    return cleanAddress;
  }
  const coordText = `GPS: ${Number(lat).toFixed(5)}, ${Number(lng).toFixed(5)}`;
  if (cleanAddress.includes(Number(lat).toFixed(4)) && cleanAddress.includes(Number(lng).toFixed(4))) {
    return cleanAddress;
  }
  return `${cleanAddress} (${coordText})`;
}

/**
 * Automatic location fallback when native browser GPS is denied or unavailable
 * (e.g., inside restricted iframes or desktops without GPS):
 * 1. Client-side IP geolocation (resolves the end-user's real city/region IP directly)
 * 2. Server-side /api/maps/geolocate proxy (client x-forwarded-for -> Google Maps Geolocation API)
 */
export async function detectDeviceLocationFallback(fetchImpl = globalThis.fetch) {
  if (typeof fetchImpl !== 'function') {
    return { ok: false, error: 'Network geolocation unavailable.' };
  }

  // 1. Browser-origin IP geolocation (matches the real user's public IP, not cloud datacenter)
  const ipProviders = [
    {
      url: 'https://ipwho.is/',
      parse: (d) =>
        d && d.success !== false && Number.isFinite(Number(d.latitude)) && Number.isFinite(Number(d.longitude))
          ? {
              lat: Number(d.latitude),
              lng: Number(d.longitude),
              label: [d.city, d.region, d.country].filter(Boolean).join(', '),
              source: 'browser_ip',
            }
          : null,
    },
    {
      url: 'https://ipapi.co/json/',
      parse: (d) =>
        d && !d.error && Number.isFinite(Number(d.latitude)) && Number.isFinite(Number(d.longitude))
          ? {
              lat: Number(d.latitude),
              lng: Number(d.longitude),
              label: [d.city, d.region, d.country_name].filter(Boolean).join(', '),
              source: 'browser_ip',
            }
          : null,
    },
  ];

  for (const provider of ipProviders) {
    try {
      const res = await fetchImpl(provider.url, {
        headers: { Accept: 'application/json' },
        signal: typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? AbortSignal.timeout(4000) : undefined,
      });
      if (res?.ok) {
        const data = await res.json().catch(() => null);
        const parsed = provider.parse(data);
        if (parsed) {
          return {
            ok: true,
            lat: Math.round(parsed.lat * 1000000) / 1000000,
            lng: Math.round(parsed.lng * 1000000) / 1000000,
            label: parsed.label,
            source: parsed.source,
          };
        }
      }
    } catch {
      // Try next provider
    }
  }

  // 2. Server-side Google Maps Geolocation API / client IP proxy
  try {
    const res = await fetchImpl('/api/maps/geolocate', {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
      signal: typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? AbortSignal.timeout(5500) : undefined,
    });
    const data = await res?.json?.().catch(() => null);
    if (isQuotaExceededError(data, res?.status)) {
      notifyGmpQuotaExceeded();
    } else if (res?.ok && data?.ok && Number.isFinite(Number(data.lat)) && Number.isFinite(Number(data.lng))) {
      return {
        ok: true,
        lat: Math.round(Number(data.lat) * 1000000) / 1000000,
        lng: Math.round(Number(data.lng) * 1000000) / 1000000,
        label: [data.city, data.region, data.country].filter(Boolean).join(', '),
        source: data.source || 'google_geolocation',
      };
    }
  } catch {
    // Fall through cleanly
  }

  return {
    ok: false,
    error: 'Unable to auto-detect location. Click directly on the map, search a place, or paste a Google Maps link.',
  };
}
