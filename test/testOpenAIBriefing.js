require('dotenv').config();
const { generateBriefing } = require('../src/services/openaiService');

async function testBriefing() {
  const mockAccident = {
    victim_phone: "+919876543210",
    gps: {
      lat: 12.9716,
      lng: 77.5946
    },
    accident_details: "2-wheeler collision, 1 victim with reported leg injury, conscious but unable to move."
  };

  console.log("Testing OpenAI Briefing Generation...\n");
  
  if (!process.env.OPENAI_API_KEY) {
    console.log("OPENAI_API_KEY is missing. Enabling DRY_RUN mode.");
    process.env.DRY_RUN = 'true';
  }

  try {
    const briefing = await generateBriefing(mockAccident);
    console.log("\n--- GENERATED BRIEFING ---");
    console.log(briefing);
    console.log("--------------------------\n");
  } catch (error) {
    console.error("Test failed:", error);
  }
}

testBriefing();
