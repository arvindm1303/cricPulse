/**
 * Main Application Logic for Cricket Live Scores
 * Handles tab switching, data fetching, and real-time updates
 */

// Application State
const AppState = {
    selectedMatchId: null,
    selectedTab: 'live',
    refreshInterval: null,
    isVisible: true,
    matches: [],
    lastUpdated: null
};

// DOM Elements
const elements = {
    matchSelect: document.getElementById('matchSelect'),
    refreshBtn: document.getElementById('refreshBtn'),
    lastUpdated: document.getElementById('lastUpdated'),
    tabButtons: document.querySelectorAll('.tab-btn'),
    tabPanes: document.querySelectorAll('.tab-pane'),
    loadingSpinner: document.getElementById('loadingSpinner'),
    errorMessage: document.getElementById('errorMessage'),
    errorText: document.getElementById('errorText'),
    retryBtn: document.getElementById('retryBtn'),
    liveScoreContent: document.getElementById('liveScoreContent'),
    scorecardContent: document.getElementById('scorecardContent'),
    squadContent: document.getElementById('squadContent')
};

// ==================== Initialization ====================

/**
 * Initialize the application
 */
async function init() {
    console.log('Initializing Cricket Live Scores...');
    
    // Check if API is configured
    if (!CricketApiService.isConfigured()) {
        showError('API key not configured. Please add your API key to config.js');
        return;
    }
    
    // Set up event listeners
    setupEventListeners();
    
    // Set up page visibility for auto-refresh control
    setupPageVisibility();
    
    // Load initial data
    await loadMatches();
    
    // Start auto-refresh
    startAutoRefresh();
}

/**
 * Set up all event listeners
 */
function setupEventListeners() {
    // Match selection
    elements.matchSelect.addEventListener('change', handleMatchSelection);
    
    // Tab switching
    elements.tabButtons.forEach(button => {
        button.addEventListener('click', () => switchTab(button.dataset.tab));
    });
    
    // Manual refresh
    elements.refreshBtn.addEventListener('click', handleManualRefresh);
    
    // Retry button
    elements.retryBtn.addEventListener('click', handleRetry);
}

/**
 * Set up Page Visibility API to pause refresh when tab is hidden
 */
function setupPageVisibility() {
    document.addEventListener('visibilitychange', () => {
        AppState.isVisible = document.visibilityState === 'visible';
        
        if (AppState.isVisible) {
            console.log('Page became visible, refreshing...');
            refreshCurrentView();
        } else {
            console.log('Page hidden, pausing refresh');
        }
    });
}

// ==================== Match Loading ====================

/**
 * Load available matches
 */
async function loadMatches() {
    showLoading(true);
    hideError();
    
    try {
        const matches = await CricketApiService.getMatches();
        AppState.matches = matches;
        populateMatchDropdown(matches);
        
        // Auto-select first live match if available
        const liveMatch = matches.find(m => m.status === 'live' || m.status === 'in-progress');
        if (liveMatch) {
            elements.matchSelect.value = liveMatch.id;
            await handleMatchSelection();
        }
        
    } catch (error) {
        console.error('Error loading matches:', error);
        showError(`Failed to load matches: ${error.message}`);
    } finally {
        showLoading(false);
    }
}

/**
 * Populate match dropdown with available matches
 */
function populateMatchDropdown(matches) {
    elements.matchSelect.innerHTML = '<option value="">Select a match...</option>';
    
    if (!matches || matches.length === 0) {
        const option = document.createElement('option');
        option.textContent = 'No matches available';
        option.disabled = true;
        elements.matchSelect.appendChild(option);
        return;
    }
    
    // Sort live matches first
    const sortedMatches = [...matches].sort((a, b) => {
        const aLive = a.status === 'live' || a.status === 'in-progress';
        const bLive = b.status === 'live' || b.status === 'in-progress';
        if (aLive && !bLive) return -1;
        if (!aLive && bLive) return 1;
        return 0;
    });
    
    sortedMatches.forEach(match => {
        const option = document.createElement('option');
        option.value = match.id;
        
        const isLive = match.status === 'live' || match.status === 'in-progress';
        const status = isLive ? '🔴 ' : '';
        option.textContent = `${status}${match.t1} vs ${match.t2} - ${match.status}`;
        
        elements.matchSelect.appendChild(option);
    });
}

// ==================== Tab Switching ====================

/**
 * Switch between tabs
 * @param {string} tabName - Tab name to switch to
 */
function switchTab(tabName) {
    AppState.selectedTab = tabName;
    
    // Update tab buttons
    elements.tabButtons.forEach(button => {
        button.classList.toggle('active', button.dataset.tab === tabName);
    });
    
    // Update tab panes
    elements.tabPanes.forEach(pane => {
        pane.classList.toggle('active', pane.id === `${tabName}-tab`);
    });
    
    // Refresh content if match is selected
    if (AppState.selectedMatchId) {
        refreshCurrentView();
    }
}

// ==================== Data Loading ====================

/**
 * Handle match selection change
 */
async function handleMatchSelection() {
    AppState.selectedMatchId = elements.matchSelect.value;
    
    if (!AppState.selectedMatchId) {
        clearAllContent();
        return;
    }
    
    // Clear cache for this match to get fresh data
    CricketApiService.clearCache(`scorecard_${AppState.selectedMatchId}`);
    CricketApiService.clearCache(`squad_${AppState.selectedMatchId}`);
    
    await refreshCurrentView();
}

/**
 * Refresh current view based on selected tab
 */
async function refreshCurrentView() {
    if (!AppState.selectedMatchId) return;
    
    switch (AppState.selectedTab) {
        case 'live':
            await loadLiveScore();
            break;
        case 'scorecard':
            await loadScorecard();
            break;
        case 'squad':
            await loadSquad();
            break;
    }
    
    updateLastUpdated();
}

/**
 * Load live score data
 */
async function loadLiveScore() {
    showLoading(true);
    hideError();
    
    try {
        const matchInfo = await CricketApiService.getMatchInfo(AppState.selectedMatchId);
        renderLiveScore(matchInfo);
    } catch (error) {
        console.error('Error loading live score:', error);
        showError(`Failed to load live score: ${error.message}`);
    } finally {
        showLoading(false);
    }
}

/**
 * Load scorecard data
 */
async function loadScorecard() {
    showLoading(true);
    hideError();
    
    try {
        const scorecard = await CricketApiService.getScorecard(AppState.selectedMatchId);
        renderScorecard(scorecard);
    } catch (error) {
        console.error('Error loading scorecard:', error);
        showError(`Failed to load scorecard: ${error.message}`);
    } finally {
        showLoading(false);
    }
}

/**
 * Load squad data
 */
async function loadSquad() {
    showLoading(true);
    hideError();
    
    try {
        const squad = await CricketApiService.getSquad(AppState.selectedMatchId);
        renderSquad(squad);
    } catch (error) {
        console.error('Error loading squad:', error);
        showError(`Failed to load squad: ${error.message}`);
    } finally {
        showLoading(false);
    }
}

// ==================== Rendering Functions ====================

/**
 * Render live score view
 */
function renderLiveScore(matchInfo) {
    if (!matchInfo) {
        elements.liveScoreContent.innerHTML = createNoData('No live score data available');
        return;
    }
    
    const html = `
        <div class="match-header">
            <div class="teams">
                <div class="team">
                    <div class="team-name">${matchInfo.t1}</div>
                    <div class="team-score">${matchInfo.t1s || 'Yet to bat'}</div>
                </div>
                <div class="team-vs">VS</div>
                <div class="team">
                    <div class="team-name">${matchInfo.t2}</div>
                    <div class="team-score">${matchInfo.t2s || 'Yet to bat'}</div>
                </div>
            </div>
            <div class="match-status">
                ${matchInfo.status === 'live' ? '<span class="live-badge">LIVE</span>' : ''}
                <span>${matchInfo.status}</span>
            </div>
        </div>
        
        ${renderBattingStats(matchInfo)}
        ${renderBowlerStats(matchInfo)}
    `;
    
    elements.liveScoreContent.innerHTML = html;
}

/**
 * Render batting statistics
 */
function renderBattingStats(matchInfo) {
    if (!matchInfo.batting || matchInfo.batting.length === 0) {
        return '';
    }
    
    const batting = matchInfo.batting[0];
    return `
        <div class="score-section">
            <div class="section-header">
                <span class="section-title">Batting</span>
                <span class="overs-info">${batting.score || '0/0'} (${batting.overs || '0'} overs)</span>
            </div>
            <table class="stats-table">
                <thead>
                    <tr>
                        <th>Batsman</th>
                        <th class="numeric">R</th>
                        <th class="numeric">B</th>
                        <th class="numeric">4s</th>
                        <th class="numeric">6s</th>
                        <th class="numeric">SR</th>
                    </tr>
                </thead>
                <tbody>
                    ${batting.batters && batting.batters.map(batter => `
                        <tr>
                            <td>
                                <div class="player-name">${batter.batter}</div>
                                ${batter.out ? `<div class="dismissal-info">out: ${batter.out}</div>` : ''}
                            </td>
                            <td class="numeric runs">${batter.r || 0}</td>
                            <td class="numeric">${batter.b || 0}</td>
                            <td class="numeric">${batter['4s'] || 0}</td>
                            <td class="numeric">${batter['6s'] || 0}</td>
                            <td class="numeric">${batter.sr || '0.00'}</td>
                        </tr>
                    `).join('') || '<tr><td colspan="6" class="text-center">No batting data</td></tr>'}
                </tbody>
            </table>
        </div>
    `;
}

/**
 * Render bowler statistics
 */
function renderBowlerStats(matchInfo) {
    if (!matchInfo.bowling || matchInfo.bowling.length === 0) {
        return '';
    }
    
    const bowling = matchInfo.bowling[0];
    return `
        <div class="score-section">
            <div class="section-header">
                <span class="section-title">Bowling</span>
            </div>
            <table class="stats-table">
                <thead>
                    <tr>
                        <th>Bowler</th>
                        <th class="numeric">O</th>
                        <th class="numeric">M</th>
                        <th class="numeric">R</th>
                        <th class="numeric">W</th>
                        <th class="numeric">ECO</th>
                    </tr>
                </thead>
                <tbody>
                    ${bowling.bowlers && bowling.bowlers.map(bowler => `
                        <tr>
                            <td class="player-name">${bowler.bowler}</td>
                            <td class="numeric">${bowler.o || 0}</td>
                            <td class="numeric">${bowler.m || 0}</td>
                            <td class="numeric">${bowler.r || 0}</td>
                            <td class="numeric runs">${bowler.w || 0}</td>
                            <td class="numeric">${bowler.eco || '0.00'}</td>
                        </tr>
                    `).join('') || '<tr><td colspan="6" class="text-center">No bowling data</td></tr>'}
                </tbody>
            </table>
        </div>
    `;
}

/**
 * Render scorecard view
 */
function renderScorecard(scorecard) {
    if (!scorecard || scorecard.length === 0) {
        elements.scorecardContent.innerHTML = createNoData('No scorecard data available');
        return;
    }
    
    let html = '';
    
    scorecard.forEach((inning, index) => {
        html += `
            <div class="innings-header">
                ${inning.inning || `Inning ${index + 1}`}
            </div>
            
            ${renderBattingTable(inning.batting)}
            ${renderBowlingTable(inning.bowling)}
        `;
    });
    
    elements.scorecardContent.innerHTML = html;
}

/**
 * Render batting table for scorecard
 */
function renderBattingTable(batting) {
    if (!batting) return '';
    
    return `
        <div class="batting-table">
            <div class="table-header">Batting</div>
            <table class="stats-table">
                <thead>
                    <tr>
                        <th>Batsman</th>
                        <th class="numeric">R</th>
                        <th class="numeric">B</th>
                        <th class="numeric">4s</th>
                        <th class="numeric">6s</th>
                        <th class="numeric">SR</th>
                    </tr>
                </thead>
                <tbody>
                    ${batting.map(batter => `
                        <tr>
                            <td>
                                <div class="player-name">${batter.batter}</div>
                                ${batter.out ? `<div class="dismissal-info">${batter.out}</div>` : ''}
                            </td>
                            <td class="numeric runs">${batter.r || 0}</td>
                            <td class="numeric">${batter.b || 0}</td>
                            <td class="numeric">${batter['4s'] || 0}</td>
                            <td class="numeric">${batter['6s'] || 0}</td>
                            <td class="numeric">${batter.sr || '0.00'}</td>
                        </tr>
                    `).join('')}
                    ${batting.total ? `
                        <tr class="total-row">
                            <td>Total</td>
                            <td class="numeric runs">${batting.total.r || 0}/${batting.total.w || 0}</td>
                            <td class="numeric" colspan="4">${batting.total.overs || '0'} overs</td>
                        </tr>
                    ` : ''}
                    ${batting.extras ? `
                        <tr class="extras-row">
                            <td>Extras</td>
                            <td class="numeric">${batting.extras.r || 0}</td>
                            <td class="numeric" colspan="4">
                                (b ${batting.extras.b || 0}, lb ${batting.extras.lb || 0}, w ${batting.extras.wd || 0}, nb ${batting.extras.nb || 0})
                            </td>
                        </tr>
                    ` : ''}
                </tbody>
            </table>
        </div>
    `;
}

/**
 * Render bowling table for scorecard
 */
function renderBowlingTable(bowling) {
    if (!bowling) return '';
    
    return `
        <div class="bowling-table">
            <div class="table-header">Bowling</div>
            <table class="stats-table">
                <thead>
                    <tr>
                        <th>Bowler</th>
                        <th class="numeric">O</th>
                        <th class="numeric">M</th>
                        <th class="numeric">R</th>
                        <th class="numeric">W</th>
                        <th class="numeric">ECO</th>
                    </tr>
                </thead>
                <tbody>
                    ${bowling.map(bowler => `
                        <tr>
                            <td class="player-name">${bowler.bowler}</td>
                            <td class="numeric">${bowler.o || 0}</td>
                            <td class="numeric">${bowler.m || 0}</td>
                            <td class="numeric">${bowler.r || 0}</td>
                            <td class="numeric runs">${bowler.w || 0}</td>
                            <td class="numeric">${bowler.eco || '0.00'}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

/**
 * Render squad view
 */
function renderSquad(squad) {
    if (!squad || squad.length === 0) {
        elements.squadContent.innerHTML = createNoData('No squad data available');
        return;
    }
    
    let html = '';
    
    squad.forEach(teamSquad => {
        html += `
            <div class="squad-section">
                <div class="squad-header">
                    <span class="squad-team-name">${teamSquad.team}</span>
                    <span>Playing XI</span>
                </div>
                <div class="squad-list">
                    ${teamSquad.players && teamSquad.players.map((player, index) => `
                        <div class="squad-player">
                            <div class="player-avatar">${getPlayerInitials(player.name)}</div>
                            <div class="player-info">
                                <div class="player-name">${player.name}</div>
                                <div class="player-role">${player.role || 'Player'}</div>
                            </div>
                        </div>
                    `).join('') || '<p>No players available</p>'}
                </div>
            </div>
        `;
    });
    
    elements.squadContent.innerHTML = html;
}

/**
 * Get player initials for avatar
 */
function getPlayerInitials(name) {
    if (!name) return '?';
    const parts = name.trim().split(' ');
    if (parts.length === 1) {
        return parts[0].charAt(0).toUpperCase();
    }
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

// ==================== Auto-Refresh ====================

/**
 * Start auto-refresh interval
 */
function startAutoRefresh() {
    if (AppState.refreshInterval) {
        clearInterval(AppState.refreshInterval);
    }
    
    AppState.refreshInterval = setInterval(async () => {
        if (AppState.isVisible && AppState.selectedMatchId) {
            console.log('Auto-refreshing...');
            await refreshCurrentView();
        }
    }, API_CONFIG.REFRESH_INTERVAL);
    
    console.log(`Auto-refresh started (every ${API_CONFIG.REFRESH_INTERVAL / 1000}s)`);
}

/**
 * Handle manual refresh button click
 */
async function handleManualRefresh() {
    elements.refreshBtn.classList.add('spinning');
    
    // Clear all cache
    CricketApiService.clearCache();
    
    // Reload matches and current view
    await loadMatches();
    if (AppState.selectedMatchId) {
        await refreshCurrentView();
    }
    
    setTimeout(() => {
        elements.refreshBtn.classList.remove('spinning');
    }, 1000);
}

/**
 * Handle retry button click
 */
async function handleRetry() {
    if (AppState.selectedMatchId) {
        await refreshCurrentView();
    } else {
        await loadMatches();
    }
}

// ==================== UI Helpers ====================

/**
 * Show/hide loading spinner
 */
function showLoading(show) {
    if (show) {
        elements.loadingSpinner.classList.remove('hidden');
    } else {
        elements.loadingSpinner.classList.add('hidden');
    }
}

/**
 * Show error message
 */
function showError(message) {
    elements.errorText.textContent = message;
    elements.errorMessage.classList.remove('hidden');
}

/**
 * Hide error message
 */
function hideError() {
    elements.errorMessage.classList.add('hidden');
}

/**
 * Update last updated timestamp
 */
function updateLastUpdated() {
    const now = new Date();
    AppState.lastUpdated = now;
    elements.lastUpdated.textContent = `Updated: ${now.toLocaleTimeString()}`;
}

/**
 * Clear all content views
 */
function clearAllContent() {
    elements.liveScoreContent.innerHTML = createNoData('Select a match to view live scores');
    elements.scorecardContent.innerHTML = createNoData('Select a match to view scorecard');
    elements.squadContent.innerHTML = createNoData('Select a match to view squad');
}

/**
 * Create no data placeholder
 */
function createNoData(message) {
    return `
        <div class="no-data">
            <span class="no-data-icon">📊</span>
            <p>${message}</p>
        </div>
    `;
}

// ==================== Start Application ====================

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
