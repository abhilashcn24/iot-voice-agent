const { OpenAI } = require('openai');
const logger = require('../utils/logger');

/**
 * Calls OpenAI API to generate a spoken briefing string
 * @param {Object} accidentData - The accident details (enriched with location + hospital info)
 * @returns {Promise<string>} The generated spoken text
 */
async function generateBriefing(accidentData) {
  try {
    logger.info('Generating briefing with OpenAI...');
    
    // In DRY_RUN mode or if API key is missing (for local testing), return mock response
    if (process.env.DRY_RUN === 'true' || !process.env.OPENAI_API_KEY) {
      logger.warn('OPENAI_API_KEY is missing or DRY_RUN is true. Returning mock briefing.');
      return `This is an automated emergency alert. An accident has been detected near ${accidentData.location_address || 'unknown location'}. There is one victim with reported injuries. The victim's phone number is ${accidentData.victim_phone}. Please dispatch immediate assistance.`;
    }

    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    const systemPrompt = `You are an emergency dispatch assistant. Generate a clear, calm spoken briefing for a hospital operator.

CRITICAL RULES:
- NEVER say GPS coordinates or lat/long. Use the provided location_address, location_area, location_city, and location_landmark instead.
- Mention area, city, and landmark so the hospital knows exactly where to send help.
- PHONE NUMBERS: Always spell out each digit individually with spaces. For example: "+91 9 8 1 9 7 4 2 8 9 2 6" NOT "nine billion" or "ninety eight crore". Say each digit one by one.
- Be factual. Be concise.
- Cover: exact location (area, city, landmark), number of victims, observed injuries, vehicle type, and victim contact number.
- Maximum 60 seconds when read aloud.
- Do not include any formatting, markdown, or bullet points — plain spoken text only.
- Speak as if you are talking to a hospital emergency desk operator on the phone.`;
    
    const userMessage = JSON.stringify(accidentData);

    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage }
      ],
      max_tokens: 300
    });

    const briefing = response.choices[0].message.content;
    logger.info('Briefing generated successfully');
    
    return briefing;
  } catch (error) {
    logger.error('Error generating OpenAI briefing', error);
    throw error;
  }
}

module.exports = { generateBriefing };
