const express = require('express');
const router = express.Router();
const logger = require('../utils/logger');

/**
 * GET/POST /twiml/bridge
 * Webhook hit by Twilio when the outbound call is answered.
 * Returns TwiML that opens a bidirectional Media Stream to our WebSocket bridge.
 */
router.all('/bridge', (req, res) => {
  try {
    const callId = req.query.callId;
    const serverUrl = process.env.PUBLIC_SERVER_URL || '';

    if (!callId) {
      logger.error('Missing callId in Twilio webhook');
      res.set('Content-Type', 'text/xml');
      return res.send(`<?xml version="1.0" encoding="UTF-8"?><Response><Say voice="alice">System error. Missing call ID.</Say></Response>`);
    }

    // Build WebSocket URL from the public server URL
    let wssHost = serverUrl.replace(/\/$/, '').replace(/^http/, 'ws');
    const streamUrl = `${wssHost}/ws/bridge?callId=${callId}`;

    logger.info(`Returning TwiML with Media Stream → ${streamUrl}`);

    const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Connect>
    <Stream url="${streamUrl}" />
  </Connect>
</Response>`;

    res.set('Content-Type', 'text/xml');
    res.send(twiml);
  } catch (err) {
    logger.error('Error generating TwiML', err);
    res.set('Content-Type', 'text/xml');
    res.send(`<?xml version="1.0" encoding="UTF-8"?><Response><Say voice="alice">System error occurred.</Say></Response>`);
  }
});

module.exports = router;
