const twilio = require('twilio');
const crypto = require('crypto');
const logger = require('../utils/logger');

const briefingsMap = new Map();

function escapeXml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}

/**
 * Initiates outbound Twilio call.
 * If PUBLIC_SERVER_URL is set → uses webhook + ElevenLabs Conversational AI (interactive).
 * If not → falls back to inline TwiML with Twilio's built-in voice.
 */
async function initiateEmergencyCall(victimPhone, hospitalPhone, briefing, hospitalName) {
  try {
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const fromPhone = process.env.TWILIO_PHONE_NUMBER;
    const serverUrl = process.env.PUBLIC_SERVER_URL;

    if (!accountSid || !authToken || !fromPhone) {
      logger.warn('Twilio configuration missing. Skipping call.');
      return { callSid: 'mock_call_sid', callId: 'mock_uuid' };
    }

    const client = new twilio.Twilio(accountSid, authToken);
    const callId = crypto.randomUUID();

    // Store briefing for the WebSocket bridge to retrieve
    briefingsMap.set(callId, { briefing, hospitalName: hospitalName || 'Emergency Services' });
    setTimeout(() => { briefingsMap.delete(callId); }, 60 * 60 * 1000);

    const safeName = escapeXml(hospitalName || 'Emergency Services');
    const safeB = escapeXml(briefing);

    let callOptions;

    if (serverUrl && process.env.ELEVENLABS_API_KEY && process.env.ELEVENLABS_AGENT_ID) {
      // INTERACTIVE MODE: Use webhook → WebSocket bridge → ElevenLabs Conversational AI
      const webhookUrl = `${serverUrl}/twiml/bridge?callId=${callId}`;
      logger.info(`Using ElevenLabs Conversational AI (interactive). Webhook: ${webhookUrl}`);
      callOptions = { url: webhookUrl, to: hospitalPhone, from: fromPhone };
    } else {
      // FALLBACK: Inline TwiML with Twilio's built-in voice
      logger.warn('Falling back to Twilio built-in voice (no tunnel or ElevenLabs config)');
      const twimlString = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="alice">Hello, this is an automated emergency dispatch agent. Am I speaking to ${safeName}?</Say>
  <Pause length="3"/>
  <Say voice="alice">${safeB}</Say>
  <Say voice="alice">End of report. Goodbye.</Say>
</Response>`;
      callOptions = { twiml: twimlString, to: hospitalPhone, from: fromPhone };
    }

    const call = await client.calls.create(callOptions);
    logger.info(`Twilio call initiated. SID: ${call.sid}`);
    return { callSid: call.sid, callId };
  } catch (error) {
    logger.error('Error initiating Twilio call', error);
    throw error;
  }
}

module.exports = { initiateEmergencyCall, briefingsMap };
