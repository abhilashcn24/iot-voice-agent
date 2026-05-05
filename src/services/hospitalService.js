const logger = require('../utils/logger');

// Haversine formula to calculate distance in km
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * 
    Math.sin(dLon / 2) * Math.sin(dLon / 2); 
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)); 
  return R * c;
}

/**
 * Reverse geocode coordinates using free OpenStreetMap Nominatim API (no API key needed)
 * @param {number} lat
 * @param {number} lng
 * @returns {Promise<Object>} { formatted_address, area, city, landmark }
 */
async function reverseGeocode(lat, lng) {
  const fallback = { formatted_address: `Near coordinates ${lat.toFixed(2)}, ${lng.toFixed(2)}`, area: '', city: '', landmark: '' };

  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`;
    const response = await fetch(url, {
      headers: { 'User-Agent': 'AccidentEmergencyVoiceAgent/1.0' }
    });
    const data = await response.json();

    if (!data || data.error) {
      logger.warn('Nominatim reverse geocode returned no results');
      return fallback;
    }

    const addr = data.address || {};
    const area = addr.suburb || addr.neighbourhood || addr.village || addr.hamlet || '';
    const city = addr.city || addr.town || addr.state_district || addr.county || '';
    const landmark = addr.road || addr.amenity || addr.building || '';
    const state = addr.state || '';

    const formatted = data.display_name || fallback.formatted_address;

    logger.info(`Reverse geocoded: ${area}, ${city}, ${state}`);

    return {
      formatted_address: formatted,
      area: area,
      city: city,
      state: state,
      landmark: landmark
    };
  } catch (error) {
    logger.error('Reverse geocoding failed', error);
    return fallback;
  }
}

/**
 * Find nearest hospital using Overpass API (OpenStreetMap) — no API key needed!
 * Falls back to DESTINATION_PHONE for testing.
 * @param {number} lat
 * @param {number} lng
 * @returns {Promise<Object>} Hospital info
 */
async function findNearestHospital(lat, lng) {
  const fallbackPhone = process.env.DESTINATION_PHONE || process.env.TWILIO_PHONE_NUMBER || "112";

  try {
    logger.info(`Looking up nearest hospital for coordinates: ${lat}, ${lng}...`);

    // Use Overpass API to find hospitals within 10km
    const query = `[out:json][timeout:10];node["amenity"="hospital"](around:10000,${lat},${lng});out body 5;`;
    const overpassUrl = `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`;

    const response = await fetch(overpassUrl, {
      headers: { 'User-Agent': 'AccidentEmergencyVoiceAgent/1.0' }
    });
    const data = await response.json();

    if (!data.elements || data.elements.length === 0) {
      logger.warn('No hospitals found within 10km via Overpass.');

      // Try a wider search (25km)
      const widerQuery = `[out:json][timeout:10];node["amenity"="hospital"](around:25000,${lat},${lng});out body 5;`;
      const widerUrl = `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(widerQuery)}`;
      const widerResp = await fetch(widerUrl, { headers: { 'User-Agent': 'AccidentEmergencyVoiceAgent/1.0' } });
      const widerData = await widerResp.json();

      if (!widerData.elements || widerData.elements.length === 0) {
        logger.warn('No hospitals found within 25km either.');
        return {
          name: "Nearest Hospital",
          phone: fallbackPhone,
          address: null,
          distance_km: null
        };
      }

      data.elements = widerData.elements;
    }

    // Find the closest one
    let closest = null;
    let closestDist = Infinity;

    for (const el of data.elements) {
      const dist = calculateDistance(lat, lng, el.lat, el.lon);
      if (dist < closestDist) {
        closestDist = dist;
        closest = el;
      }
    }

    const hospitalName = closest.tags?.name || closest.tags?.['name:en'] || 'Nearby Hospital';
    const hospitalAddr = closest.tags?.['addr:full'] || closest.tags?.['addr:street'] || '';

    // Try to get phone from OSM tags
    const hospitalPhone = closest.tags?.phone || closest.tags?.['contact:phone'] || null;

    const hospitalInfo = {
      name: hospitalName,
      phone: hospitalPhone || fallbackPhone,
      address: hospitalAddr,
      distance_km: closestDist.toFixed(2)
    };

    logger.info(`Found nearest hospital: ${hospitalInfo.name} at ${hospitalInfo.distance_km}km — ${hospitalInfo.address}`);
    return hospitalInfo;

  } catch (error) {
    logger.error('Error fetching hospital details', error);
    return {
      name: "Emergency Services",
      phone: fallbackPhone,
      address: null,
      distance_km: null
    };
  }
}

module.exports = { findNearestHospital, reverseGeocode };
