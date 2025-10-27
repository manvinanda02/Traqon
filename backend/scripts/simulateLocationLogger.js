const axios = require('axios');

// CONFIGURE THESE:
const API_URL = 'http://localhost:5000/api/gps/log'; // Change port if needed
const VEHICLE_ID = 'YOUR_VEHICLE_ID_HERE'; // Replace with a real vehicle ID
const USER_ID = 'YOUR_USER_ID_HERE'; // Replace with a real user ID
const INTERVAL_MS = 30 * 1000; // 30 seconds for demo; set to 10 * 60 * 1000 for 10 min

function getRandomLocation() {
  // Example: somewhere in India
  const baseLat = 28.6139;
  const baseLng = 77.2090;
  return {
    latitude: baseLat + (Math.random() - 0.5) * 0.1,
    longitude: baseLng + (Math.random() - 0.5) * 0.1
  };
}

async function postLocation() {
  const { latitude, longitude } = getRandomLocation();
  try {
    const res = await axios.post(API_URL, {
      vehicle_id: VEHICLE_ID,
      user_id: USER_ID,
      latitude,
      longitude
    }, {
      headers: {
        'Content-Type': 'application/json',
        // 'Authorization': 'Bearer <token>' // Add if your API requires auth
      }
    });
    console.log(`[${new Date().toLocaleTimeString()}] Location logged:`, latitude, longitude);
  } catch (err) {
    console.error('Error posting location:', err.response?.data || err.message);
  }
}

console.log('Starting simulated location logger...');
postLocation();
setInterval(postLocation, INTERVAL_MS); 