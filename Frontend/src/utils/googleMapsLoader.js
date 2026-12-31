import { importLibrary, setOptions } from '@googlemaps/js-api-loader';
import { isQuotaExceededError, notifyGmpQuotaExceeded } from './deliveryMap.js';

export const GMP_ATTRIBUTION_ID = 'gmp_mcp_codeassist_v1_aistudio';
export const GMP_DEMO_MAP_ID = 'DEMO_MAP_ID';

let configured = false;
let mapsLoadPromise = null;

export function getGoogleMapsApiKey() {
  const key =
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_GOOGLE_MAPS_API_KEY) || '';
  return String(key).trim();
}

export function hasGoogleMapsApiKey() {
  return Boolean(getGoogleMapsApiKey());
}

/**
 * Loads modern Google Maps JS libraries (maps, marker, places) via @googlemaps/js-api-loader.
 * Uses only non-deprecated APIs: Map, AdvancedMarkerElement, PinElement, Place, AutocompleteSuggestion.
 */
export async function loadGoogleMapsLibraries() {
  const apiKey = getGoogleMapsApiKey();
  if (!apiKey) {
    return { ok: false, reason: 'missing_key' };
  }

  if (!configured) {
    setOptions({
      key: apiKey,
      v: 'weekly',
      language: 'en',
      region: 'KH',
    });
    configured = true;
  }

  if (!mapsLoadPromise) {
    mapsLoadPromise = Promise.all([
      importLibrary('maps'),
      importLibrary('marker'),
      importLibrary('places'),
    ])
      .then(([mapsLib, markerLib, placesLib]) => ({
        ok: true,
        mapsLib,
        markerLib,
        placesLib,
      }))
      .catch((err) => {
        mapsLoadPromise = null;
        if (isQuotaExceededError(err)) {
          notifyGmpQuotaExceeded();
        }
        return { ok: false, reason: 'load_failed', error: err };
      });
  }

  return mapsLoadPromise;
}

/**
 * Fetches live Places API (New) autocomplete suggestions using AutocompleteSuggestion + SessionToken.
 */
export async function fetchGooglePlaceSuggestions(input, sessionToken, center) {
  const clean = String(input || '').trim();
  if (clean.length < 2) return [];

  const libs = await loadGoogleMapsLibraries();
  if (!libs.ok || !libs.placesLib?.AutocompleteSuggestion) {
    return [];
  }

  try {
    const request = {
      input: clean,
      language: 'en',
      region: 'kh',
      includedRegionCodes: ['kh'],
    };
    if (sessionToken) {
      request.sessionToken = sessionToken;
    }
    if (center && Number.isFinite(Number(center.lat)) && Number.isFinite(Number(center.lng))) {
      request.locationBias = {
        center: { lat: Number(center.lat), lng: Number(center.lng) },
        radius: 35000,
      };
    }

    const { suggestions } =
      await libs.placesLib.AutocompleteSuggestion.fetchAutocompleteSuggestions(request);

    return (suggestions || [])
      .map((s) => s?.placePrediction)
      .filter(Boolean)
      .slice(0, 5)
      .map((prediction) => ({
        placeId: prediction.placeId || '',
        mainText: prediction.mainText?.text || prediction.text?.text || '',
        secondaryText: prediction.secondaryText?.text || '',
        fullText: prediction.text?.text || '',
        prediction,
      }));
  } catch (err) {
    if (isQuotaExceededError(err)) {
      notifyGmpQuotaExceeded();
    }
    return [];
  }
}

/**
 * Resolves a selected AutocompleteSuggestion PlacePrediction into lat/lng + formattedAddress.
 */
export async function resolveGooglePlacePrediction(prediction) {
  if (!prediction || typeof prediction.toPlace !== 'function') {
    return { ok: false, error: 'Invalid place selection.' };
  }
  try {
    const place = prediction.toPlace();
    await place.fetchFields({
      fields: ['displayName', 'formattedAddress', 'location'],
    });
    const loc = place.location;
    if (!loc) {
      return { ok: false, error: 'Selected place has no coordinates.' };
    }
    const lat = typeof loc.lat === 'function' ? loc.lat() : Number(loc.lat);
    const lng = typeof loc.lng === 'function' ? loc.lng() : Number(loc.lng);
    return {
      ok: true,
      lat: Math.round(lat * 1000000) / 1000000,
      lng: Math.round(lng * 1000000) / 1000000,
      address: place.formattedAddress || place.displayName || `${lat.toFixed(6)}, ${lng.toFixed(6)}`,
      displayName: place.displayName || '',
    };
  } catch (err) {
    if (isQuotaExceededError(err)) {
      notifyGmpQuotaExceeded();
    }
    return { ok: false, error: 'Unable to fetch selected place details.' };
  }
}

/**
 * Searches for a place using Places API (New) Place.searchByText().
 */
export async function searchGooglePlaceByText(textQuery, biasCenter) {
  const clean = String(textQuery || '').trim();
  if (!clean) return { ok: false, error: 'Enter a place or address to search.' };

  const libs = await loadGoogleMapsLibraries();
  if (!libs.ok || !libs.placesLib?.Place?.searchByText) {
    return { ok: false, reason: 'unavailable' };
  }

  try {
    const request = {
      textQuery: clean,
      fields: ['displayName', 'formattedAddress', 'location'],
      language: 'en',
      region: 'kh',
      maxResultCount: 3,
    };
    if (biasCenter && Number.isFinite(Number(biasCenter.lat)) && Number.isFinite(Number(biasCenter.lng))) {
      request.locationBias = {
        lat: Number(biasCenter.lat),
        lng: Number(biasCenter.lng),
      };
    }

    const { places } = await libs.placesLib.Place.searchByText(request);
    const first = Array.isArray(places) ? places[0] : null;
    if (!first?.location) {
      return { ok: false, reason: 'zero_results' };
    }
    const lat = typeof first.location.lat === 'function' ? first.location.lat() : Number(first.location.lat);
    const lng = typeof first.location.lng === 'function' ? first.location.lng() : Number(first.location.lng);
    const address =
      first.formattedAddress ||
      (first.displayName ? `${first.displayName}, Cambodia` : `${lat.toFixed(6)}, ${lng.toFixed(6)}`);

    return {
      ok: true,
      lat: Math.round(lat * 1000000) / 1000000,
      lng: Math.round(lng * 1000000) / 1000000,
      address,
      displayName: first.displayName || '',
      source: 'google_places',
    };
  } catch (err) {
    if (isQuotaExceededError(err)) {
      notifyGmpQuotaExceeded();
    }
    return { ok: false, reason: 'error' };
  }
}
