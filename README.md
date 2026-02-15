# Cricket Score Viewer 🏏

A Cricbuzz-style cricket score viewer with real-time live scores, built with HTML, CSS, and vanilla JavaScript.

## Features

- **Live Cricket Scores**: Real-time match updates with auto-refresh
- **Match Selection**: Browse and select from current/live matches
- **Scorecard View**: Detailed batting and bowling statistics
- **Squad View**: Team playing XI and player information
- **Auto-Refresh**: Automatic updates every 30 seconds for live matches
- **Responsive Design**: Mobile-first dark theme inspired by Cricbuzz
- **Error Handling**: Graceful handling of API errors and network issues
- **Page Visibility API**: Pauses refresh when tab is not visible to save resources

## Screenshots

The application features:
- Dark theme matching Cricbuzz's visual style
- Pulsing live indicator for ongoing matches
- Clean tab-based navigation (Live, Scorecard, Squad)
- Comprehensive player statistics tables
- Loading states and error messages

## Setup Instructions

### 1. Get API Key

1. Visit [cricapi.com](https://www.cricapi.com/)
2. Sign up for a free account
3. Navigate to the API dashboard
4. Copy your API key

### 2. Configure API Key

1. Open `frontend/config.js` in a text editor
2. Replace `YOUR_API_KEY_HERE` with your actual API key:

```javascript
const API_CONFIG = {
  apiKey: 'YOUR_ACTUAL_API_KEY_HERE', // Paste your key here
  baseUrl: 'https://api.cricapi.com/v1',
  // ... rest of config
};
```

### 3. Run the Application

Since this is a static HTML/JS application, you have several options:

**Option A: Direct File Access**
- Simply open `frontend/index.html` in your web browser
- No server required for basic usage

**Option B: Local Server (Recommended)**
Using Python:
```bash
cd frontend
python -m http.server 8000
```
Then visit `http://localhost:8000`

Using Node.js (if you have http-server installed):
```bash
cd frontend
npx http-server
```

Using PHP:
```bash
cd frontend
php -S localhost:8000
```

## Usage

1. **Select a Match**: Use the dropdown to choose a match from the list
2. **View Live Score**: The default tab shows live scores with current batsmen and bowlers
3. **Check Scorecard**: Click the "Scorecard" tab for detailed innings statistics
4. **View Squad**: Click the "Squad" tab to see team lineups (requires premium API)
5. **Refresh Manually**: Click the refresh button to force an update
6. **Auto-Refresh**: Live matches automatically refresh every 30 seconds

## File Structure

```
cricket-score-viewer/
├── frontend/
│   ├── config.js          # API configuration
│   ├── index.html         # Main HTML structure
│   ├── style.css          # Cricbuzz-inspired dark theme
│   ├── api-service.js     # API interaction layer
│   └── script.js          # Main application logic
├── README.md              # This file
└── .gitignore             # Git ignore rules
```

## API Details

### Endpoints Used

- **Matches List**: `/matches` - Get list of current and upcoming matches
- **Scorecard**: `/match_scorecard` - Get detailed scorecard for a match
- **Squad**: `/match_squad` - Get team squad information (premium feature)

### Rate Limiting

The free tier of CricAPI has rate limits. The application implements:
- Response caching (30 seconds)
- Automatic retry on rate limit errors
- Graceful error messages when limits are exceeded

### Data Caching

API responses are cached for 30 seconds to reduce API calls and improve performance. Manual refresh bypasses the cache.

## Features Breakdown

### Live Score Tab
- Team names and current scores
- Overs completed and run rate
- Current batsmen statistics (runs, balls, 4s, 6s, strike rate)
- Current bowler statistics (overs, maidens, runs, wickets, economy)
- Live indicator (pulsing green dot) for ongoing matches
- On-strike batsman highlighting

### Scorecard Tab
- Complete innings information
- Batting tables with dismissal details
- Bowling tables with economy rates
- All players who have batted or bowled

### Squad Tab
- Playing XI for both teams
- Player roles and batting order
- Clean, easy-to-read layout

## Technical Details

### Technologies Used
- **HTML5**: Semantic markup and structure
- **CSS3**: Modern styling with Flexbox and Grid
- **Vanilla JavaScript**: ES6+ modules, Fetch API
- **CricAPI**: Third-party cricket data API

### Browser Compatibility
- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

### Key Implementation Details

**Module Pattern**
- API service encapsulated in separate module
- Clean separation of concerns
- Easy to test and maintain

**Event-Driven Architecture**
- Tab switching triggers data loading
- Visibility API pauses refresh
- Manual refresh bypasses cache

**Responsive Design**
- Mobile-first approach
- CSS Grid for complex layouts
- Flexbox for flexible components
- Touch-friendly UI elements

**Error Handling**
- Network error detection
- Invalid API key handling
- Rate limit detection
- Missing data graceful degradation

## Troubleshooting

### "API key not configured" error
- Check that you've added your API key to `frontend/config.js`
- Ensure the key is not wrapped in quotes if you copied it from the dashboard
- Verify your API key is active on cricapi.com

### "Rate limit exceeded" error
- Wait a few moments before refreshing
- The free tier has limits on API calls per day
- Consider upgrading to a paid plan for higher limits

### "No matches available"
- This can happen when no matches are currently scheduled or live
- Try again later when matches are scheduled
- The API only returns matches from the last few days

### Scorecard not loading
- Some matches may not have detailed scorecard data available
- This is more common for older or completed matches
- Try selecting a different match

### Squad showing as empty
- Squad data requires a premium API subscription
- The free tier may not include this endpoint
- Contact CricAPI support for premium access

## Development

### Adding New Features
The codebase is structured for easy extension:
- Add new tabs in `index.html`
- Implement tab logic in `script.js`
- Style new components in `style.css`
- Add API methods in `api-service.js`

### Customizing the Theme
Edit CSS variables in `style.css`:
```css
:root {
    --bg-primary: #1a1a2e;
    --bg-secondary: #16213e;
    --accent-color: #e94560;
    --accent-green: #00d26a;
    /* ... more variables */
}
```

## API Key Security

⚠️ **Important**: Never commit your actual API key to version control!

The `.gitignore` file is configured to prevent accidental commits of:
- Modified `config.js` files with real keys
- Any files containing sensitive data

When sharing your project, always:
1. Keep `config.js` with placeholder keys
2. Document how to obtain and add the API key
3. Use environment variables in production deployments

## License

This project is provided as-is for educational purposes. Cricket data is provided by CricAPI subject to their terms of service.

## Credits

- Cricket data powered by [CricAPI](https://www.cricapi.com/)
- Design inspired by [Cricbuzz](https://www.cricbuzz.com/)

## Support

For issues related to:
- **API functionality**: Contact CricAPI support
- **Application bugs**: Check the code and console for errors
- **Setup issues**: Review this README's troubleshooting section

Enjoy live cricket scores! 🏏
