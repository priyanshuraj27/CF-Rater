# CF Rater

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Version](https://img.shields.io/badge/version-0.1.0-green.svg)
![Chrome](https://img.shields.io/badge/chrome-compatible-brightgreen.svg)
![Edge](https://img.shields.io/badge/edge-compatible-brightgreen.svg)

A Chrome/Edge extension that shows Codeforces contest rating predictions in real-time.

## Screenshot

![CF Rater Demo](screenshot.png)
*Screenshot coming soon*

## Features

- Injects a floating overlay on Codeforces contest pages
- Fetches contest standings via the Codeforces API
- Computes rating changes using an Elo-based estimator
- Shows predicted delta and new rating for the logged-in user

## Installation

### Load Unpacked (Developer Mode)

1. Clone or download this repository
2. Open Chrome/Edge and go to `chrome://extensions` or `edge://extensions`
3. Enable **Developer mode**
4. Click **Load unpacked** and select the folder containing `manifest.json`
5. Navigate to any Codeforces contest page while logged in

### From Release (if published)

Download the extension from the Chrome Web Store or Edge Add-ons (coming soon).

## Structure

```
manifest.json              # Extension manifest
popup.html                 # Popup UI
src/
  content.js               # Content script (injected into CF pages)
  popup.js                 # Popup logic
  background.js            # Service worker
  rating.js                # Rating computation (Elo-based)
  utils.js                 # API helpers
  styles/
    content.css            # Overlay styles
    popup.css              # Popup styles
icon16.png, icon48.png, icon128.png  # Extension icons (placeholders)
```

## How It Works

1. The extension injects a content script into Codeforces contest pages
2. It detects your logged-in handle automatically
3. Fetches contest standings via the Codeforces API
4. Computes rating changes using an Elo-based algorithm
5. Displays predictions in a floating overlay

## Troubleshooting

**Extension not showing overlay:**
- Ensure you're on a Codeforces contest page (`/contest/[id]`)
- Check that you're logged into Codeforces
- Open browser console (F12) and check for errors

**"Handle not found" message:**
- You may not be in the top 500 participants
- Try increasing the count in `src/content.js` (line with `fetchContestStandings`)

**API errors:**
- The Codeforces API may be rate-limited or temporarily unavailable
- Wait a few minutes and refresh the page

## Notes

- Icons are placeholder files; replace with actual PNG images before publishing.
- Rating calculations are approximate and may not match official CF results.
- The extension uses dynamic imports to load ES modules in the content script.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT
