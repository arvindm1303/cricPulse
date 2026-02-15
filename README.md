# Cricket Live Scores Viewer

A Cricbuzz-inspired cricket score viewer with real-time live scores, scorecard, and squad views. Built with pure HTML, CSS, and JavaScript using the CricAPI.

![Cricket Live Scores](https://img.shields.io/badge/Status-Bright_Green-success) 
![Version](https://img.shields.io/badge/Version-1.0.0-blue)

## Features

- 🏏 **Live Match Scores** - Real-time updates for current matches
- 📊 **Detailed Scorecards** - Complete batting and bowling statistics
- 👥 **Squad Information** - Playing XI for both teams
- 🔄 **Auto-Refresh** - Updates every 30 seconds for live matches
- 📱 **Responsive Design** - Mobile-first, works on all devices
- 🌙 **Dark Theme** - Easy on the eyes, Cricbuzz-inspired styling
- ⚡ **Smart Caching** - Reduces API calls and improves performance

## Screenshots

### Live Score View
- Current match scores with team names
- Live indicator for ongoing matches
- Batsman statistics (runs, balls, 4s, 6s, strike rate)
- Bowler statistics (overs, maidens, runs, wickets, economy)

### Scorecard View
- Complete batting tables with dismissal information
- Detailed bowling figures
- Extras breakdown (byes, leg byes, wides, no-balls)
- Innings-wise breakdown

### Squad View
- Playing XI for both teams
- Player avatars with initials
- Player roles and positions

## Prerequisites

- A modern web browser (Chrome, Firefox, Safari, Edge)
- A free API key from [CricAPI](https://www.cricapi.com/)

## Setup Instructions

### 1. Get Your API Key

1. Visit [https://www.cricapi.com/](https://www.cricapi.com/)
2. Sign up for a free account
3. Navigate to your account dashboard
4. Copy your API key

### 2. Configure the API Key

1. Open `frontend/config.js` in a text editor
2. Replace `YOUR_API_KEY_HERE` with your actual API key:

```javascript
const API_CONFIG = {
    BASE_URL: 'https://api.cricapi.com/v1',
    API_KEY: 'your_actual_api_key_here',  // Replace this
    // ... rest of config
};
```

3. Save the file

### 3. Run the Application

Simply open `frontend/index.html` in your web browser:

- **Option 1**: Double-click `index.html` to open in default browser
- **Option 2**: Drag and drop `index.html` into your browser window
- **Option 3**: Right-click `index.html` → Open with → Your browser

For development, you can use a local server:

```bash
# Using Python 3
cd frontend
python -m http.server 8000

# Using Python 2
cd frontend
python -m SimpleHTTPServer 8000

# Using Node.js (http-server)
cd frontend
npx http-server -p 8000
```

Then visit: `http://localhost:8000`

## Usage Guide

### Selecting a Match

1. Use the dropdown at the top to select a match
2. Live matches are highlighted with a red indicator (🔴)
3. The app will automatically load the live score view

### Switching Views

Click on the tabs at the top to switch between:
- **Live Score** - Current match status and live stats
- **Scorecard** - Complete batting and bowling figures
- **Squad** - Team lineups and player information

### Manual Refresh

Click the refresh button (🔄) in the header to:
- Manually refresh the current view
- Reload the match list
- Clear the cache

### Auto-Refresh Behavior

- Live matches auto-refresh every 30 seconds
- Refreshing pauses when the tab is hidden (saves bandwidth)
- Resumes automatically when you switch back to the tab

## Project Structure

```
cricket-live-scores/
├── frontend/
│   ├── config.js          # API configuration (add your key here)
│   ├── index.html         # Main HTML structure
│   ├── style.css          # Dark theme styling
│   ├── api-service.js     # API interaction module
│   └── script.js          # Main application logic
├── .gitignore             # Excludes config files with API keys
└── README.md              # This file
```

## API Endpoints Used

The application uses the following CricAPI endpoints:

- `GET /matches` - List of current and recent matches
- `GET /match_scorecard` - Detailed scorecard for a match
- `GET /match_squad` - Squad information for a match
- `GET /match_info` - Basic match information and live score

## Technical Details

### Technologies Used

- **HTML5** - Semantic markup
- **CSS3** - Flexbox, Grid, CSS Variables, Animations
- **Vanilla JavaScript** - ES6+, Fetch API, Module Pattern

### Key Features

- **Module Pattern**: API service is encapsulated in a module
- **Event-Driven Architecture**: All actions triggered by user events
- **Page Visibility API**: Pauses refresh when tab is hidden
- **Smart Caching**: 5-minute cache reduces API calls
- **Error Handling**: Graceful degradation on API failures
- **Loading States**: Spinners and error messages for better UX

### Browser Compatibility

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Opera 76+

## Configuration Options

You can modify settings in `frontend/config.js`:

```javascript
const API_CONFIG = {
    BASE_URL: 'https://api.cricapi.com/v1',
    API_KEY: 'your_key_here',
    
    // Cache duration in milliseconds (5 minutes)
    CACHE_DURATION: 5 * 60 * 1000,
    
    // Refresh interval for live matches (30 seconds)
    REFRESH_INTERVAL: 30000,
    
    // Request timeout (10 seconds)
    TIMEOUT: 10000
};
```

## Troubleshooting

### API Key Issues

**Problem**: "API key not configured" error

**Solution**: 
1. Open `frontend/config.js`
2. Replace `YOUR_API_KEY_HERE` with your actual CricAPI key
3. Refresh the page

### No Matches Available

**Problem**: Match dropdown shows "No matches available"

**Solution**:
1. Check your internet connection
2. Verify your API key is valid
3. Check if CricAPI service is operational
4. Some times of day may have fewer live matches

### Data Not Updating

**Problem**: Live scores not refreshing

**Solution**:
1. Click the manual refresh button
2. Check the browser console for errors
3. Verify you're not in a cached view (try switching tabs)
4. Check if the match is actually live

### Styling Issues

**Problem**: Page looks broken

**Solution**:
1. Ensure `style.css` is in the same folder as `index.html`
2. Clear browser cache
3. Try a different browser

## Rate Limiting

The free tier of CricAPI has rate limits. The application:
- Caches responses for 5 minutes
- Only refreshes live matches every 30 seconds
- Pauses when tab is hidden
- Respects the API's rate limits

If you hit rate limits, the app will show an error message. Wait a few minutes before retrying.

## Security Notes

- Your API key is stored in `frontend/config.js`
- This file is included in `.gitignore` to prevent accidentally committing keys
- Never share your API key publicly
- Consider using a proxy server for production deployments

## Future Enhancements

Potential improvements for future versions:

- Ball-by-ball commentary
- Match predictions and win probability
- Player profiles and statistics
- Historical match data
- Push notifications for wickets and milestones
- Match highlights and video clips
- Multiple match comparison
- Fantasy team integration

## Contributing

This is a standalone project, but feel free to:
- Report bugs
- Suggest new features
- Submit pull requests
- Improve documentation

## License

This project is open source and available for personal and educational use.

## Credits

- **Data Source**: [CricAPI](https://www.cricapi.com/)
- **Design Inspiration**: [Cricbuzz](https://www.cricbuzz.com/)
- **Icons**: Emoji-based icons for simplicity

## Support

For issues related to:
- **API**: Contact [CricAPI Support](https://www.cricapi.com/support)
- **Application**: Check the troubleshooting section above

---

Made with 🏏 for cricket fans everywhere!
