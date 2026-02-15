/**
 * Cricket API Service
 * Handles all API interactions with CricAPI
 */

class CricketApiService {
    constructor(config) {
        this.baseUrl = config.baseUrl;
        this.apiKey = config.apiKey;
        this.endpoints = config.endpoints;
        this.cache = new Map();
        this.cacheTimeout = 30000; // 30 seconds cache
    }

    /**
     * Build URL with API key and parameters
     */
    buildUrl(endpoint, params = {}) {
        const url = new URL(this.baseUrl + endpoint);
        url.searchParams.append('apikey', this.apiKey);
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
                url.searchParams.append(key, value);
            }
        });
        return url.toString();
    }

    /**
     * Get cached response if available and not expired
     */
    getCached(cacheKey) {
        const cached = this.cache.get(cacheKey);
        if (cached && Date.now() - cached.timestamp < this.cacheTimeout) {
            return cached.data;
        }
        return null;
    }

    /**
     * Cache a response
     */
    setCache(cacheKey, data) {
        this.cache.set(cacheKey, {
            data,
            timestamp: Date.now()
        });
    }

    /**
     * Make API request with error handling
     */
    async fetch(endpoint, params = {}, useCache = true) {
        const cacheKey = `${endpoint}:${JSON.stringify(params)}`;

        // Check cache first
        if (useCache) {
            const cached = this.getCached(cacheKey);
            if (cached) {
                return cached;
            }
        }

        try {
            const url = this.buildUrl(endpoint, params);
            const response = await fetch(url);

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();

            // Check for API errors
            if (data.status === 'error') {
                throw new Error(data.message || 'API request failed');
            }

            // Cache successful response
            this.setCache(cacheKey, data);

            return data;
        } catch (error) {
            console.error(`API Error for ${endpoint}:`, error);
            throw this.handleError(error);
        }
    }

    /**
     * Handle and format errors
     */
    handleError(error) {
        if (error.message.includes('HTTP error! status: 401')) {
            return new Error('Invalid API key. Please check your configuration.');
        }
        if (error.message.includes('HTTP error! status: 429')) {
            return new Error('Rate limit exceeded. Please wait a moment.');
        }
        if (error.message.includes('HTTP error! status: 404')) {
            return new Error('Requested data not found.');
        }
        if (error.message.includes('Failed to fetch')) {
            return new Error('Network error. Please check your connection.');
        }
        return error;
    }

    /**
     * Get list of current and live matches
     */
    async getMatches() {
        const response = await this.fetch(this.endpoints.matches);
        return this.filterMatches(response.data || []);
    }

    /**
     * Filter matches to show relevant ones
     */
    filterMatches(matches) {
        return matches.filter(match => {
            // Include live matches, recent matches, and upcoming matches
            const status = (match.status || '').toLowerCase();
            return status.includes('live') ||
                   status.includes('scheduled') ||
                   status.includes('result') ||
                   !match.matchEnded;
        });
    }

    /**
     * Get match scorecard
     */
    async getScorecard(matchId) {
        const response = await this.fetch(this.endpoints.scorecard, { id: matchId });
        return response.data || [];
    }

    /**
     * Get match squad
     */
    async getSquad(matchId) {
        try {
            const response = await this.fetch(this.endpoints.squad, { id: matchId });
            return response.data || [];
        } catch (error) {
            // Squad endpoint might not be available in all plans
            console.warn('Squad data not available:', error.message);
            return null;
        }
    }

    /**
     * Get detailed match info including live score
     */
    async getMatchInfo(matchId) {
        const scorecard = await this.getScorecard(matchId);
        return this.parseScorecard(scorecard);
    }

    /**
     * Parse scorecard data for live view
     */
    parseScorecard(scorecardData) {
        if (!scorecardData || scorecardData.length === 0) {
            return null;
        }

        // CricAPI returns array of innings, take the last/most recent for live view
        const latestInning = scorecardData[scorecardData.length - 1];

        return {
            battingTeam: latestInning.battingTeam,
            bowlingTeam: latestInning.bowlingTeam,
            score: latestInning.score,
            wickets: latestInning.wickets,
            overs: latestInning.overs,
            runRate: latestInning.runRate,
            batsmen: latestInning.batsmen || [],
            bowlers: latestInning.bowlers || [],
            commentary: latestInning.commentary || '',
            status: latestInning.status || 'Live'
        };
    }

    /**
     * Format scorecard for display
     */
    formatScorecard(scorecardData) {
        if (!scorecardData || scorecardData.length === 0) {
            return [];
        }

        return scorecardData.map(inning => ({
            team: inning.battingTeam,
            score: inning.score,
            wickets: inning.wickets,
            overs: inning.overs,
            extras: inning.extras || {},
            batsmen: inning.batsmen || [],
            bowlers: inning.bowlers || []
        }));
    }

    /**
     * Format squad for display
     */
    formatSquad(squadData, matchInfo) {
        if (!squadData || squadData.length === 0) {
            // Try to create basic squad from match info
            if (matchInfo) {
                return this.createBasicSquad(matchInfo);
            }
            return [];
        }

        return squadData.map(squad => ({
            team: squad.team,
            players: squad.players || []
        }));
    }

    /**
     * Create basic squad from match info when full squad not available
     */
    createBasicSquad(matchInfo) {
        const teams = [];
        
        if (matchInfo.t1 && matchInfo.t1s) {
            teams.push({
                team: matchInfo.t1,
                players: []
            });
        }
        
        if (matchInfo.t2 && matchInfo.t2s) {
            teams.push({
                team: matchInfo.t2,
                players: []
            });
        }

        return teams;
    }

    /**
     * Clear cache (useful for manual refresh)
     */
    clearCache() {
        this.cache.clear();
    }

    /**
     * Get cache size for debugging
     */
    getCacheSize() {
        return this.cache.size;
    }
}

// Export for use in other modules
export { CricketApiService };
