const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const { validateTriggerPayload } = require('../utils/validateRequest');
const { generateBriefing } = require('../services/openaiService');
const { findNearestHospital, reverseGeocode } = require('../services/hospitalService');
const { updateAgentConfig } = require('../services/elevenLabsService');
const { initiateEmergencyCall } = require('../services/twilioService');
const logger = require('../utils/logger');

/**
 * POST /trigger-emergency
 * Triggered by the victim's phone to alert the system of an accident.
 */
router.post('/', authMiddleware, async (req, res, next) => {
  try {
    const payload = req.body;
    logger.info('Received emergency trigger request');

    // 1. Validate payload
    const validationErrors = validateTriggerPayload(payload);
    if (validationErrors.length > 0) {
      logger.warn(`Validation failed: ${validationErrors.join(', ')}`);
      return res.status(400).json({ error: 'Invalid payload', details: validationErrors });
    }

    const { victim_phone, gps } = payload;

    // 2. Reverse geocode to get human-readable location
    const location = await reverseGeocode(gps.lat, gps.lng);
    logger.info(`Location resolved: ${location.formatted_address}`);

    // 3. Find Nearest Hospital
    const hospital = await findNearestHospital(gps.lat, gps.lng);
    logger.info(`Hospital: ${hospital.name} — ${hospital.address}`);

    // 4. Enrich payload with location and hospital info for the briefing
    const enrichedPayload = {
      ...payload,
      location_address: location.formatted_address,
      location_area: location.area,
      location_city: location.city,
      location_landmark: location.landmark,
      nearest_hospital: hospital.name,
      hospital_address: hospital.address,
      hospital_distance_km: hospital.distance_km
    };

    // 5. Generate Briefing via OpenAI (now with readable location + hospital)
    const briefing = await generateBriefing(enrichedPayload);
    logger.info(`Briefing preview: ${briefing.substring(0, 100)}...`);
    
    // 6. Update ElevenLabs Agent Prompt dynamically
    await updateAgentConfig(briefing, hospital.name);

    // 7. Initiate Twilio Call
    const callResult = await initiateEmergencyCall(victim_phone, hospital.phone, briefing, hospital.name);

    // 7. Respond to client
    res.status(200).json({
      status: 'success',
      message: 'Emergency protocol initiated successfully',
      hospital: hospital,
      location: location,
      call: {
        sid: callResult.callSid,
        id: callResult.callId
      },
      briefing_preview: briefing.substring(0, 100) + '...'
    });

  } catch (error) {
    logger.error('Error processing emergency trigger', error);
    next(error); // Passes to global errorHandler
  }
});

module.exports = router;
