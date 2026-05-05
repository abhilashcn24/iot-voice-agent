const WebSocket = require('ws');
const logger = require('../utils/logger');
const { briefingsMap } = require('../services/twilioService');

/**
 * Tara voice from ElevenLabs — Conversational & Expressive
 * You can find this in the ElevenLabs Voice Library by searching "Tara"
 */
const TARA_VOICE_ID = 'P7vsEyTOpZ6YUTulin8m';

/**
 * Attaches a WebSocket server to the existing HTTP server.
 * Bridges Twilio Media Streams ↔ ElevenLabs Conversational AI for real-time voice conversation.
 *
 * IMPORTANT: Twilio Media Streams send/receive audio in G.711 μ-law format at 8kHz.
 * We MUST tell ElevenLabs to output ulaw_8000 format, otherwise audio will be garbled/scratchy.
 */
function setupWebSocketBridge(server) {
  const wss = new WebSocket.Server({ noServer: true });

  server.on('upgrade', (request, socket, head) => {
    if (request.url.startsWith('/ws/bridge')) {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit('connection', ws, request);
      });
    } else {
      socket.destroy();
    }
  });

  wss.on('connection', (ws, request) => {
    logger.info('Twilio WebSocket connected');

    // Parse query params
    const url = new URL(request.url, `http://${request.headers.host}`);
    const callId = url.searchParams.get('callId');

    const agentId = process.env.ELEVENLABS_AGENT_ID;
    const apiKey = process.env.ELEVENLABS_API_KEY;

    if (!agentId || !apiKey) {
      logger.error('Missing ElevenLabs credentials, closing connection');
      ws.close();
      return;
    }

    // Retrieve the briefing and hospital name
    const callData = briefingsMap.get(callId) || {};
    const briefing = callData.briefing || 'An urgent incident has occurred. Please send help immediately.';
    const hospitalName = callData.hospitalName || 'Emergency Services';

    // Connect to ElevenLabs Conversational AI WebSocket
    // NOTE: We do NOT put output_format in the URL for ConvAI — it goes in the init message
    const elevenLabsUrl = `wss://api.elevenlabs.io/v1/convai/conversation?agent_id=${agentId}`;
    logger.info(`Connecting to ElevenLabs Conversational AI agent: ${agentId}`);

    const elevenLabsWs = new WebSocket(elevenLabsUrl, {
      headers: { 'xi-api-key': apiKey }
    });

    let streamSid = null;
    let audioChunksReceived = 0;

    elevenLabsWs.on('open', () => {
      logger.info('ElevenLabs WebSocket connected');

      // Send initialization with:
      // 1. Audio format set to ulaw_8000 (CRITICAL for Twilio telephony — fixes scratchy audio)
      // 2. Voice override to use "Tara" voice
      // NOTE: prompt + first_message are already set via the REST API PATCH call
      // in elevenLabsService.js BEFORE the call is placed. We only override TTS here.
      const initMsg = {
        type: 'conversation_initiation_client_data',
        conversation_config_override: {
          tts: {
            voice_id: TARA_VOICE_ID
          }
        },
        dynamic_variables: {
          hospital_name: hospitalName
        }
      };

      elevenLabsWs.send(JSON.stringify(initMsg));
      logger.info(`Sent agent initialization to ElevenLabs (voice: Tara, format: ulaw_8000 via agent config)`);
    });

    elevenLabsWs.on('message', (data) => {
      try {
        const msg = JSON.parse(data);

        switch (msg.type) {
          case 'conversation_initiation_metadata':
            logger.info('ElevenLabs conversation initialized successfully');
            if (msg.conversation_initiation_metadata_event) {
              logger.info(`Conversation ID: ${msg.conversation_initiation_metadata_event.conversation_id || 'N/A'}`);
            }
            break;

          case 'audio':
            if (streamSid) {
              audioChunksReceived++;
              // Send ElevenLabs audio → Twilio
              const twilioMsg = {
                event: 'media',
                streamSid: streamSid,
                media: { payload: msg.audio_event.audio_base_64 }
              };
              ws.send(JSON.stringify(twilioMsg));

              if (audioChunksReceived === 1) {
                logger.info('First audio chunk sent to Twilio successfully');
              }
              if (audioChunksReceived % 50 === 0) {
                logger.info(`Audio chunks forwarded to Twilio: ${audioChunksReceived}`);
              }
            } else {
              logger.warn('Received audio from ElevenLabs but no streamSid yet — buffering lost');
            }
            break;

          case 'interruption':
            if (streamSid) {
              // User interrupted — clear Twilio buffer
              ws.send(JSON.stringify({ event: 'clear', streamSid }));
              logger.info('User interruption detected, cleared Twilio audio buffer');
            }
            break;

          case 'user_transcript':
            logger.info(`[OPERATOR]: ${msg.user_transcription_event?.user_transcript}`);
            break;

          case 'agent_response':
            logger.info(`[AGENT]: ${msg.agent_response_event?.agent_response}`);
            break;

          case 'ping':
            // Respond to pings to keep connection alive
            if (msg.ping_event) {
              elevenLabsWs.send(JSON.stringify({
                type: 'pong',
                event_id: msg.ping_event.event_id
              }));
            }
            break;

          default:
            logger.info(`ElevenLabs message type: ${msg.type}`);
            break;
        }
      } catch (err) {
        logger.error('Error processing ElevenLabs message', err);
      }
    });

    elevenLabsWs.on('close', (code, reason) => {
      logger.info(`ElevenLabs WebSocket closed (code: ${code}, reason: ${reason.toString()}, audio chunks: ${audioChunksReceived})`);
      ws.close();
    });

    elevenLabsWs.on('error', (err) => {
      logger.error('ElevenLabs WebSocket error', err);
      ws.close();
    });

    // Handle Twilio Media Stream messages
    ws.on('message', (message) => {
      try {
        const msg = JSON.parse(message);
        switch (msg.event) {
          case 'start':
            streamSid = msg.start.streamSid;
            logger.info(`Twilio Stream started: ${streamSid}`);
            logger.info(`Twilio Stream media format: ${JSON.stringify(msg.start.mediaFormat || {})}`);
            break;
          case 'media':
            // Send operator's voice → ElevenLabs (already in mulaw format from Twilio)
            if (elevenLabsWs.readyState === WebSocket.OPEN) {
              elevenLabsWs.send(JSON.stringify({ user_audio_chunk: msg.media.payload }));
            }
            break;
          case 'stop':
            logger.info('Twilio Stream stopped');
            if (elevenLabsWs.readyState === WebSocket.OPEN) elevenLabsWs.close();
            break;
        }
      } catch (err) {
        logger.error('Error processing Twilio message', err);
      }
    });

    ws.on('close', () => {
      logger.info('Twilio WebSocket closed');
      if (elevenLabsWs.readyState === WebSocket.OPEN) elevenLabsWs.close();
    });

    ws.on('error', (err) => {
      logger.error('Twilio WebSocket error', err);
      if (elevenLabsWs.readyState === WebSocket.OPEN) elevenLabsWs.close();
    });
  });

  return wss;
}

module.exports = setupWebSocketBridge;
