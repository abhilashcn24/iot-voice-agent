require('dotenv').config();
const { initiateEmergencyCall } = require('./src/services/twilioService');

(async () => {
  try {
    await initiateEmergencyCall('victim123', '+112', 'Test Briefing');
    console.log('Success');
  } catch (err) {
    console.error('Failed:', err.message);
  }
})();
