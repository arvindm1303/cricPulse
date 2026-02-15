/**
 * CricketApiService - Handles all cricket API interactions
 * Uses module pattern for encapsulation
 */
const CricketApiService = (function() {
    const API_KEY = API_CONFIG.API_KEY;
    const BASE_URL = API_CONFIG.BASE_URL;
    const CACHE_DURATION = API_CONFIG.CACHE_DURATION;
    
    // Simple in-memory cache
    const cache = new Map();
    
    /**
     * Fetch data from API with caching and error handling
     * @param {string} endpoint - API endpoint
     * @param {Object} params - Query parameters
     * @param {string} cacheKey - Key for caching
     * @returns {Promise<Object>} API response data
     */
    async function fetchWithCache(endpoint, params = {}, cacheKey) {
        // Check cache first
        const cached = cache.get(cacheKey);
        if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
            console.log(`Cache hit for ${cacheKey}`);
            return cached.data;
        }
        
        // Build URL with parameters
        const url = new URL(BASE_URL + endpoint);
        url.searchParams.append('apikey', API_KEY);
        Object.entries(params).forEach(([key, value]) => {
            url.searchParams.append(key, value);
        });
        
        try {
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Accept': 'application/json'
                }
            });
            
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.message || `HTTP error! status: ${response.status}`);
            }
            
            if (data.status !== 'success') {
                throw new Error(data.reason || 'API request failed');
            }
            
            // Cache successful response
            cache.set(cacheKey, {
                data: data,
                timestamp: Date.now()
            });
            
            return data;
            
        } catch (error) {
            console.error(`API Error (${endpoint}):`, error);
            throw error;
        }
    }
    
    /**
     * Get list of current and live matches
     * @returns {Promise<Array>} List of matches
     */
    async function getMatches() {
        const data = await fetchWithCache(
            API_CONFIG.ENDPOINTS.MATCHES,
            {},
            'matches'
        );
        return data.data || [];
    }
    
    /**
     * Get live matches only
     * @returns {Promise<Array>} List of live matches
     */
    async function getLiveMatches() {
        const matches = await getMatches();
        return matches.filter(match => match.status === 'live' || match.status === 'in-progress');
    }
    
    /**
     * Get match scorecard
     * @param {string} matchId - Match ID
     * @returns {Promise<Object>} Scorecard data
     */
    async function getScorecard(matchId) {
        const data = await fetchWithCache(
            API_CONFIG.ENDPOINTS.SCORECARD,
            { id: matchId },
            `scorecard_${matchId}`
        );
        return data.data || [];
    }
    
    /**
     * Get match squad
     * @param {string} matchId - Match ID
     * @returns {Promise<Object>} Squad data
     */
    async function getSquad(matchId) {
        const data = await fetchWithCache(
            API_CONFIG.ENDPOINTS.SQUAD,
            { id: matchId },
            `squad_${matchId}`
        );
        return data.data || [];
    }
    
    /**
     * Get detailed match info
     * @param {string} matchId - Match ID
     * @returns {Promise<Object>} Match info data
     */
    async function getMatchInfo(matchId) {
        const data = await fetchWithCache(
            API_CONFIG.ENDPOINTS.MATCH_INFO,
            { id: matchId },
            `match_info_${matchId}`
        );
        return data.data;
    }
    
    /**
     * Clear cache
     * @param {string} key - Optional specific cache key to clear
     */
    function clearCache(key) {
        if (key) {
            cache.delete(key);
        } else {
            cache.clear();
        }
    }
    
    /**
     * Check if API key is configured
     * @returns {boolean} True if API key is set
     */
    function isConfigured() {
        return API_KEY && API_KEY !== 'YOUR_API_KEY_HERE';
    }
    
    // Public API
    return {
        getMatches,
        getLiveMatches,
        getScorecard,
        getSquad,
        getMatchInfo,
        clearCache,
        isConfigured
    };
})();
