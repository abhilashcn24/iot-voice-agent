require('dotenv').config();

const API_SECRET_TOKEN = process.env.API_SECRET_TOKEN || 'your_secret_token_here';
const PORT = process.env.PORT || 3000;

// Update VICTIM_PHONE below before running — use a real number for live test
const VICTIM_PHONE = "+1234567890"; 

async function runTest() {
  const url = `http://localhost:${PORT}/trigger-emergency`;
  
  const payload = {
    victim_phone: VICTIM_PHONE,
    gps: {
      lat: 12.9716, // Bengaluru approx
      lng: 77.5946
    },
    accident_details: "2-wheeler collision, 1 victim with reported leg injury, conscious but unable to move."
  };

  console.log(`Sending mock POST /trigger-emergency to ${url}...`);

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_SECRET_TOKEN}`
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();
    console.log("Response Status:", response.status);
    console.log("Response Data:", JSON.stringify(data, null, 2));

  } catch (err) {
    console.error("Error triggering emergency test:", err);
  }
}

runTest();
