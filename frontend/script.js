/**
 * Cricket Score Viewer - Main Application
 */

import { CricketApiService } from './api-service.js';
import { API_CONFIG, isApiKeyConfigured } from './config.js';

class CricketApp {
    constructor() {
        this.apiService = null;
        this.currentMatchId = null;
        this.matches = [];
        this.refreshTimer = null;
        this.isPaused = false;
        this.currentTab = 'live';

        this.elements = {
            matchSelector: document.getElementById('matchSelector'),
            refreshBtn: document.getElementById('refreshBtn'),
            loadingMessage: document.getElementById('loadingMessage'),
            errorMessage: document.getElementById('errorMessage'),
            errorText: document.getElementById('errorText'),
            mainContent: document.getElementById('mainContent'),
            apiKeyWarning: document.getElementById('apiKeyWarning'),
            liveScoreContent: document.getElementById('liveScoreContent'),
            scorecardContent: document.getElementById('scorecardContent'),
            squadContent: document.getElementById('squadContent'),
            lastUpdated: document.getElementById('lastUpdated'),
            tabBtns: document.querySelectorAll('.tab-btn'),
            tabPanels: document.querySelectorAll('.tab-panel')
        };

        this.init();
    }

    /**
     * Initialize the application
     */
    init() {
        // Check API key configuration
        if (!isApiKeyConfigured()) {
            this.showApiKeyWarning();
            return;
        }

        // Initialize API service
        this.apiService = new CricketApiService(API_CONFIG);

        // Set up event listeners
        this.setupEventListeners();

        // Load matches
        this.loadMatches();
    }

    /**
     * Show API key warning
     */
    showApiKeyWarning() {
        this.elements.loadingMessage.style.display = 'none';
        this.elements.errorMessage.style.display = 'none';
        this.elements.mainContent.style.display = 'none';
        this.elements.apiKeyWarning.style.display = 'block';
    }

    /**
     * Set up event listeners
     */
    setupEventListeners() {
        // Match selector change
        this.elements.matchSelector.addEventListener('change', (e) => {
            this.currentMatchId = e.target.value;
            if (this.currentMatchId) {
                this.loadMatchData();
            }
        });

        // Refresh button
        this.elements.refreshBtn.addEventListener('click', () => {
            this.manualRefresh();
        });

        // Tab switching
        this.elements.tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                this.switchTab(btn.dataset.tab);
            });
        });

        // Page visibility API to pause refresh when tab is hidden
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.isPaused = true;
                this.stopAutoRefresh();
            } else {
                this.isPaused = false;
                if (this.currentMatchId) {
                    this.startAutoRefresh();
                }
            }
        });
    }

    /**
     * Load all matches
     */
    async loadMatches() {
        this.showLoading(true);
        this.hideError();

        try {
            const response = await this.apiService.getMatches();
            this.matches = response;
            this.populateMatchSelector();

            if (this.matches.length > 0) {
                this.elements.mainContent.style.display = 'block';
                this.showLoading(false);

                // Auto-select first live match
                const liveMatch = this.matches.find(m => 
                    m.status && m.status.toLowerCase().includes('live')
                );

                if (liveMatch) {
                    this.currentMatchId = liveMatch.id;
                    this.elements.matchSelector.value = liveMatch.id;
                    this.loadMatchData();
                }
            } else {
                this.showError('No matches available at the moment.');
                this.showLoading(false);
            }
        } catch (error) {
            this.showError(error.message);
            this.showLoading(false);
        }
    }

    /**
     * Populate match selector dropdown
     */
    populateMatchSelector() {
        this.elements.matchSelector.innerHTML = '<option value="">Select a match...</option>';

        // Sort matches: live first, then others
        const sortedMatches = [...this.matches].sort((a, b) => {
            const aLive = a.status && a.status.toLowerCase().includes('live');
            const bLive = b.status && b.status.toLowerCase().includes('live');
            if (aLive && !bLive) return -1;
            if (!aLive && bLive) return 1;
            return 0;
        });

        sortedMatches.forEach(match => {
            const option = document.createElement('option');
            option.value = match.id;
            const isLive = match.status && match.status.toLowerCase().includes('live');
            option.textContent = isLive 
                ? `🔴 ${match.t1} vs ${match.t2} - ${match.status}`
                : `${match.t1} vs ${match.t2} - ${match.status || 'Match'}`;
            this.elements.matchSelector.appendChild(option);
        });
    }

    /**
     * Load data for selected match
     */
    async loadMatchData() {
        if (!this.currentMatchId) return;

        this.stopAutoRefresh();

        try {
            // Load based on current tab
            if (this.currentTab === 'live') {
                await this.loadLiveScore();
            } else if (this.currentTab === 'scorecard') {
                await this.loadScorecard();
            } else if (this.currentTab === 'squad') {
                await this.loadSquad();
            }

            this.updateLastUpdated();

            // Start auto-refresh for live matches
            const match = this.matches.find(m => m.id === this.currentMatchId);
            if (match && match.status && match.status.toLowerCase().includes('live')) {
                this.startAutoRefresh();
            }
        } catch (error) {
            this.showError(error.message);
        }
    }

    /**
     * Load live score
     */
    async loadLiveScore() {
        const matchInfo = await this.apiService.getMatchInfo(this.currentMatchId);
        const match = this.matches.find(m => m.id === this.currentMatchId);
        
        this.renderLiveScore(matchInfo, match);
    }

    /**
     * Render live score
     */
    renderLiveScore(matchInfo, match) {
        if (!matchInfo) {
            this.elements.liveScoreContent.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">🏏</div>
                    <p>Live score data not available for this match.</p>
                </div>
            `;
            return;
        }

        const isLive = match && match.status && match.status.toLowerCase().includes('live');

        this.elements.liveScoreContent.innerHTML = `
            <div class="match-info">
                <div class="match-status ${isLive ? 'live' : ''}">
                    ${isLive ? '<span class="live-indicator"></span>' : ''} ${match?.status || 'Live'}
                </div>
                <div class="teams-container">
                    <div class="team">
                        <div class="team-name">${matchInfo.battingTeam}</div>
                        <div class="team-score">${matchInfo.score}/${matchInfo.wickets}</div>
                        <div class="overs">${matchInfo.overs} overs</div>
                    </div>
                    <div class="vs">vs</div>
                    <div class="team">
                        <div class="team-name">${matchInfo.bowlingTeam}</div>
                        <div class="team-score">Yet to bat</div>
                        <div class="overs">${matchInfo.overs || 0} overs</div>
                    </div>
                </div>
                <div class="current-stats">
                    <div class="stat-box">
                        <div class="stat-label">Run Rate</div>
                        <div class="stat-value">${matchInfo.runRate || '-'}</div>
                    </div>
                    <div class="stat-box">
                        <div class="stat-label">Current Partnership</div>
                        <div class="stat-value">${this.calculatePartnership(matchInfo.batsmen)}</div>
                    </div>
                </div>
            </div>

            ${matchInfo.batsmen && matchInfo.batsmen.length > 0 ? `
                <div class="player-section">
                    <h3 class="section-header">Batting</h3>
                    <table class="stats-table">
                        <thead>
                            <tr>
                                <th>Batsman</th>
                                <th>R</th>
                                <th>B</th>
                                <th>4s</th>
                                <th>6s</th>
                                <th>SR</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${matchInfo.batsmen.slice(0, 2).map((batsman, index) => `
                                <tr class="${index === 0 ? 'on-strike' : ''}">
                                    <td>${batsman.batsman?.name || batsman.name || 'Unknown'}${index === 0 ? ' *' : ''}</td>
                                    <td class="runs">${batsman.r || 0}</td>
                                    <td>${batsman.b || 0}</td>
                                    <td>${batsman['4s'] || 0}</td>
                                    <td>${batsman['6s'] || 0}</td>
                                    <td>${batsman.sr || 0}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            ` : ''}

            ${matchInfo.bowlers && matchInfo.bowlers.length > 0 ? `
                <div class="player-section">
                    <h3 class="section-header">Bowling</h3>
                    <table class="stats-table">
                        <thead>
                            <tr>
                                <th>Bowler</th>
                                <th>O</th>
                                <th>M</th>
                                <th>R</th>
                                <th>W</th>
                                <th>Eco</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${matchInfo.bowlers.slice(0, 2).map(bowler => `
                                <tr>
                                    <td>${bowler.bowler?.name || bowler.name || 'Unknown'}</td>
                                    <td>${bowler.o || 0}</td>
                                    <td>${bowler.m || 0}</td>
                                    <td>${bowler.r || 0}</td>
                                    <td class="runs">${bowler.w || 0}</td>
                                    <td>${bowler.eco || 0}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            ` : ''}
        `;
    }

    /**
     * Calculate partnership from batsmen data
     */
    calculatePartnership(batsmen) {
        if (!batsmen || batsmen.length < 2) return '-';
        const activeBatsmen = batsmen.slice(0, 2);
        const totalRuns = activeBatsmen.reduce((sum, b) => sum + (b.r || 0), 0);
        const totalBalls = activeBatsmen.reduce((sum, b) => sum + (b.b || 0), 0);
        return totalBalls > 0 ? `${totalRuns} (${totalBalls})` : '-';
    }

    /**
     * Load scorecard
     */
    async loadScorecard() {
        const scorecardData = await this.apiService.getScorecard(this.currentMatchId);
        this.renderScorecard(scorecardData);
    }

    /**
     * Render scorecard
     */
    renderScorecard(scorecardData) {
        if (!scorecardData || scorecardData.length === 0) {
            this.elements.scorecardContent.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">📊</div>
                    <p>Scorecard not available for this match.</p>
                </div>
            `;
            return;
        }

        this.elements.scorecardContent.innerHTML = scorecardData.map(inning => `
            <div class="scorecard-section">
                <h3 class="scorecard-title">${inning.battingTeam}</h3>
                <div class="innings-info">
                    <strong>${inning.score}/${inning.wickets}</strong> in ${inning.overs} overs
                </div>

                <table class="stats-table">
                    <thead>
                        <tr>
                            <th>Batsman</th>
                            <th>R</th>
                            <th>B</th>
                            <th>4s</th>
                            <th>6s</th>
                            <th>SR</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${(inning.batsmen || []).map(batsman => `
                            <tr class="${batsman.out ? 'out-player' : ''}">
                                <td>
                                    ${batsman.batsman?.name || batsman.name || 'Unknown'}
                                    ${batsman.out ? `<br><small>${batsman.dismissal || ''}</small>` : ''}
                                </td>
                                <td class="runs">${batsman.r || 0}</td>
                                <td>${batsman.b || 0}</td>
                                <td>${batsman['4s'] || 0}</td>
                                <td>${batsman['6s'] || 0}</td>
                                <td>${batsman.sr || 0}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>

                ${inning.bowlers && inning.bowlers.length > 0 ? `
                    <h4 class="section-header">Bowling</h4>
                    <table class="stats-table bowler-table">
                        <thead>
                            <tr>
                                <th>Bowler</th>
                                <th>O</th>
                                <th>M</th>
                                <th>R</th>
                                <th>W</th>
                                <th>Eco</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${inning.bowlers.map(bowler => `
                                <tr>
                                    <td>${bowler.bowler?.name || bowler.name || 'Unknown'}</td>
                                    <td>${bowler.o || 0}</td>
                                    <td>${bowler.m || 0}</td>
                                    <td>${bowler.r || 0}</td>
                                    <td class="runs">${bowler.w || 0}</td>
                                    <td>${bowler.eco || 0}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                ` : ''}
            </div>
        `).join('');
    }

    /**
     * Load squad
     */
    async loadSquad() {
        const match = this.matches.find(m => m.id === this.currentMatchId);
        const squadData = await this.apiService.getSquad(this.currentMatchId);
        this.renderSquad(squadData, match);
    }

    /**
     * Render squad
     */
    renderSquad(squadData, match) {
        if (!squadData || squadData.length === 0) {
            this.elements.squadContent.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">👥</div>
                    <p>Squad information not available for this match.</p>
                    <p class="text-secondary">Squad data requires a premium API subscription.</p>
                </div>
            `;
            return;
        }

        this.elements.squadContent.innerHTML = `
            <div class="squad-container">
                ${squadData.map(squad => `
                    <div class="team-squad">
                        <h3 class="squad-team-name">${squad.team}</h3>
                        <ul class="player-list">
                            ${(squad.players || []).map(player => `
                                <li>
                                    <span class="player-name">${player.name || 'Unknown'}</span>
                                    <span class="player-role">${player.role || 'Player'}</span>
                                </li>
                            `).join('')}
                        </ul>
                    </div>
                `).join('')}
            </div>
        `;
    }

    /**
     * Switch between tabs
     */
    switchTab(tabName) {
        this.currentTab = tabName;

        // Update button states
        this.elements.tabBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tab === tabName);
        });

        // Update panel visibility
        this.elements.tabPanels.forEach(panel => {
            panel.classList.toggle('active', panel.id === `${tabName}Tab`);
        });

        // Load data for the selected tab
        if (this.currentMatchId) {
            this.loadMatchData();
        }
    }

    /**
     * Manual refresh
     */
    async manualRefresh() {
        this.elements.refreshBtn.classList.add('spinning');
        
        try {
            // Clear cache to force fresh data
            this.apiService.clearCache();
            
            // Reload matches to get latest list
            await this.loadMatches();
            
            // If a match is selected, reload its data
            if (this.currentMatchId) {
                await this.loadMatchData();
            }
        } finally {
            setTimeout(() => {
                this.elements.refreshBtn.classList.remove('spinning');
            }, 600);
        }
    }

    /**
     * Start auto-refresh timer
     */
    startAutoRefresh() {
        if (this.isPaused) return;
        
        this.stopAutoRefresh();
        this.refreshTimer = setInterval(() => {
            if (!document.hidden && this.currentMatchId) {
                this.loadMatchData();
            }
        }, API_CONFIG.refreshInterval);
    }

    /**
     * Stop auto-refresh timer
     */
    stopAutoRefresh() {
        if (this.refreshTimer) {
            clearInterval(this.refreshTimer);
            this.refreshTimer = null;
        }
    }

    /**
     * Update last updated timestamp
     */
    updateLastUpdated() {
        const now = new Date();
        this.elements.lastUpdated.textContent = now.toLocaleTimeString();
    }

    /**
     * Show loading state
     */
    showLoading(show) {
        this.elements.loadingMessage.style.display = show ? 'block' : 'none';
        this.elements.mainContent.style.display = show ? 'none' : 'block';
    }

    /**
     * Show error message
     */
    showError(message) {
        this.elements.errorText.textContent = message;
        this.elements.errorMessage.style.display = 'block';
        this.elements.loadingMessage.style.display = 'none';
        this.elements.mainContent.style.display = 'none';
    }

    /**
     * Hide error message
     */
    hideError() {
        this.elements.errorMessage.style.display = 'none';
    }

    /**
     * Cleanup on page unload
     */
    cleanup() {
        this.stopAutoRefresh();
    }
}

// Initialize the app
const app = new CricketApp();

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    app.cleanup();
});
