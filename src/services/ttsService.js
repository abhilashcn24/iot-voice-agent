const fs = require('fs');
const path = require('path');
const logger = require('../utils/logger');

const AUDIO_DIR = path.join(__dirname, '../../public/audio');

// Ensure audio directory exists
fs.mkdirSync(AUDIO_DIR, { recursive: true });

/**
 * Generate speech audio using ElevenLabs TTS API
 * @param {string} text - Text to convert to speech
 * @param {string} filename - Output filename (e.g. 'greeting_abc123.mp3')
 * @returns {Promise<string>} Relative URL path to the audio file
 */
async function generateAudio(text, filename) {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  const voiceId = process.env.ELEVENLABS_VOICE_ID || 'XrExE9yKIg1WjnnlVkGX'; // Matilda — Professional

  if (!apiKey) {
    logger.warn('ELEVENLABS_API_KEY not set, skipping TTS');
    return null;
  }

  try {
    logger.info(`Generating ElevenLabs TTS audio (${text.length} chars)...`);

    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
      method: 'POST',
      headers: {
        'xi-api-key': apiKey,
        'Content-Type': 'application/json',
        'Accept': 'audio/mpeg',
      },
      body: JSON.stringify({
        text,
        model_id: 'eleven_multilingual_v2',
        voice_settings: { stability: 0.6, similarity_boost: 0.75 }
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`ElevenLabs TTS failed (${response.status}): ${errText}`);
    }

    const audioBuffer = Buffer.from(await response.arrayBuffer());
    const filePath = path.join(AUDIO_DIR, filename);
    fs.writeFileSync(filePath, audioBuffer);

    logger.info(`TTS audio saved: ${filename} (${audioBuffer.length} bytes)`);
    return `/audio/${filename}`;
  } catch (error) {
    logger.error('ElevenLabs TTS error:', error);
    return null;
  }
}

/**
 * Clean up old audio files (older than 1 hour)
 */
function cleanupOldAudio() {
  try {
    const files = fs.readdirSync(AUDIO_DIR);
    const now = Date.now();
    for (const file of files) {
      const filePath = path.join(AUDIO_DIR, file);
      const stat = fs.statSync(filePath);
      if (now - stat.mtimeMs > 60 * 60 * 1000) {
        fs.unlinkSync(filePath);
      }
    }
  } catch (e) { /* ignore */ }
}

// Clean up every 30 minutes
setInterval(cleanupOldAudio, 30 * 60 * 1000);

module.exports = { generateAudio };
