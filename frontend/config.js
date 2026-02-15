// Cricket API Configuration
// TODO: Sign up at https://www.cricapi.com/ to get your free API key
// After getting the key, replace the placeholder below

const API_CONFIG = {
    BASE_URL: 'https://api.cricapi.com/v1',
    API_KEY: 'YOUR_API_KEY_HERE',
    
    // Endpoints
    ENDPOINTS: {
        MATCHES: '/matches',
        SCORECARD: '/match_scorecard',
        SQUAD: '/match_squad',
        MATCH_INFO: '/match_info'
    },
    
    // Cache duration in milliseconds (5 minutes)
    CACHE_DURATION: 5 * 60 * 1000,
    
    // Refresh interval for live matches (30 seconds)
    REFRESH_INTERVAL: 30000,
    
    // Request timeout (10 seconds)
    TIMEOUT: 10000
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = API_CONFIG;
}
