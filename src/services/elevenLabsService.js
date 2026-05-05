const logger = require('../utils/logger');

/**
 * Fetches and returns current agent details from ElevenLabs API
 * @returns {Promise<Object|null>} The agent configuration or null on error
 */
async function getAgentConfig() {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  const agentId = process.env.ELEVENLABS_AGENT_ID;

  if (!apiKey || !agentId) {
    logger.warn('Missing ElevenLabs API Key or Agent ID');
    return null;
  }

  try {
    const response = await fetch(`https://api.elevenlabs.io/v1/convai/agents/${agentId}`, {
      headers: {
        'xi-api-key': apiKey
      }
    });

    if (!response.ok) {
      throw new Error(`ElevenLabs API returned status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    logger.error('Failed to fetch ElevenLabs agent config:', error);
    return null;
  }
}

function buildFirstMessage() {
  return {
    type: 'conversation_initiation_client_data'
  };
}

/**
 * Updates the ElevenLabs Agent's prompt dynamically before a call is made.
 * @param {string} briefing - The briefing text
 * @param {string} hospitalName - The target hospital name
 */
async function updateAgentConfig(briefing, hospitalName) {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  const agentId = process.env.ELEVENLABS_AGENT_ID;

  if (!apiKey || !agentId) {
    logger.warn('Missing ElevenLabs API Key or Agent ID for updating config');
    return null;
  }

  try {
    // Tara voice ID from ElevenLabs
    const TARA_VOICE_ID = 'P7vsEyTOpZ6YUTulin8m';

    const data = {
      conversation_config: {
        agent: {
          prompt: {
            prompt: `You are an automated emergency dispatch voice agent calling a hospital to report an accident.

YOUR ROLE: You are calling ${hospitalName} to urgently report the following incident. You must deliver this briefing clearly and answer any follow-up questions the operator has.

INCIDENT BRIEFING:
${briefing}

CRITICAL VOICE RULES:
1. Speak clearly and professionally. Do NOT sound robotic, but do NOT add artificial breathing sounds. Stop and answer directly when they ask doubts regarding the incident.
2. PHONE NUMBERS: Always say each digit separately with a brief pause between them. For example: "9, 8, 1, 9, 7, 4, 2, 8, 9, 2, 6" — NEVER say "nine billion" or "ninety-eight crore" or "900 million".
3. VEHICLE NUMBERS: Spell out each character. "KA dash 0 9 dash A B dash 5 6 7 8".
4. If the operator asks any questions about the accident (location, injuries, victim details), answer from the briefing data above.
5. Be calm, professional, and empathetic. This is a life-or-death situation.
6. Keep responses concise — the operator is busy.
7. After delivering the briefing and answering questions, ask: "Is there anything else you need?" and then say goodbye.`
          },
          first_message: `Hello, this is an automated emergency dispatch agent. Am I speaking to the emergency desk at ${hospitalName}?`
        },
        tts: {
          voice_id: TARA_VOICE_ID,
          model_id: 'eleven_turbo_v2',
          agent_output_audio_format: 'ulaw_8000'
        }
      }
    };

    const response = await fetch(`https://api.elevenlabs.io/v1/convai/agents/${agentId}`, {
      method: 'PATCH',
      headers: {
        'xi-api-key': apiKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    });

    if (!response.ok) {
      throw new Error(`ElevenLabs API returned status: ${response.status}`);
    }

    logger.info('Successfully updated ElevenLabs Agent prompt and first_message via REST API.');
    return await response.json();
  } catch (error) {
    logger.error('Failed to update ElevenLabs agent config:', error);
    return null;
  }
}

module.exports = { getAgentConfig, buildFirstMessage, updateAgentConfig };
