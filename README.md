# CF Rater

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Version](https://img.shields.io/badge/version-1.0.0-green.svg)
![Chrome](https://img.shields.io/badge/chrome-compatible-brightgreen.svg)
![Edge](https://img.shields.io/badge/edge-compatible-brightgreen.svg)

Chrome/Edge extension that predicts Codeforces contest rating changes in real-time.

## Features

- 🎯 Real-time rating predictions on Codeforces contest pages
- 📊 Accurate Elo-based rating calculation algorithm
- 🔄 Fetches standings and ratings from Codeforces API
- ✨ Clean, floating overlay with minimal UI
- 🎨 Color-coded rating changes (green/red)
- 📈 Shows predicted delta and estimated new rating
- ✅ Compares predictions with actual results for finished contests

## Installation

### For Developers (Load Unpacked)

1. Clone this repository:
   ```bash
   git clone https://github.com/priyanshuraj27/CF-Rater.git
   cd CF-Rater
   ```

2. Open Chrome/Edge and navigate to:
   - Chrome: `chrome://extensions`
   - Edge: `edge://extensions`

3. Enable **Developer mode** (toggle in top-right)

4. Click **Load unpacked**

5. Select the `CF-Rater` folder

6. Navigate to any Codeforces contest standings page and click the extension icon

## Usage

1. Log in to [Codeforces](https://codeforces.com)
2. Navigate to any contest standings page (e.g., `/contest/1234/standings`)
3. Click the **CF Rater** extension icon in your browser toolbar
4. View your rating prediction in the floating overlay

## How It Works

The extension uses a modified Elo rating system that considers:
- Contest size (larger contests = more stable ratings)
- Participant rating levels (higher rated = more stable)
- Expected rank (seed) vs actual rank
- Zero-sum constraint enforcement
- Performance-based rating adjustments

## Project Structure

```
manifest.json              # Extension configuration
popup.html                 # Extension popup interface
options.html               # Settings page
src/
  content.js               # Main logic (injected into CF pages)
  popup.js                 # Popup handler
  options.js               # Settings handler
  background.js            # Service worker
  rating.js                # Rating calculation algorithm
  utils.js                 # Utility functions
  styles/
    content.css            # Overlay styles
    popup.css              # Popup styles
```

## Troubleshooting

**Extension not showing predictions:**
- Make sure you're on a Codeforces contest standings page
- Verify you're logged into Codeforces
- Click the extension icon to trigger the overlay
- Check that you participated in the contest

**"Could not detect your handle":**
- Log in to Codeforces in the same browser
- Try entering your handle manually in the input field

## Contributing

Contributions are welcome! Please feel free to submit issues or pull requests.

## License

MIT License - see [LICENSE](LICENSE) file for details

## Acknowledgments

- Thanks to [Codeforces](https://codeforces.com) for providing the API
- Rating algorithm inspired by the Elo rating system

## Links

- [GitHub Repository](https://github.com/priyanshuraj27/CF-Rater)
- [Report Issues](https://github.com/priyanshuraj27/CF-Rater/issues)

---

Made with ❤️ for the competitive programming community
