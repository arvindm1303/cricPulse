// API Configuration for Cricket Score Viewer
// ==========================================
// Sign up at https://www.cricapi.com/ to get your free API key
// Add your API key below after registering

const API_CONFIG = {
  apiKey: 'YOUR_API_KEY_HERE', // Replace with your actual CricAPI key
  baseUrl: 'https://api.cricapi.com/v1',
  refreshInterval: 30000, // 30 seconds in milliseconds
  endpoints: {
    matches: '/matches',
    scorecard: '/match_scorecard',
    squad: '/match_squad'
  }
};

// Validation function to check if API key is configured
function isApiKeyConfigured() {
  return API_CONFIG.apiKey !== 'YOUR_API_KEY_HERE' && API_CONFIG.apiKey.length > 0;
}
