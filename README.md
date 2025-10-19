# CF Rater

A Chrome/Edge extension that shows Codeforces contest rating predictions in real-time.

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

## Notes

- Icons are placeholders; replace with actual PNGs before publishing.
- Rating calculations are approximate and may not match official CF results.
- The extension uses dynamic imports to load ES modules in the content script.

## License

MIT
