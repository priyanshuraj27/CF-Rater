# Changelog

All notable changes to CF Rater will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2025-10-20

### Added
- Initial release
- Real-time rating predictions on Codeforces contest pages
- Floating overlay showing predicted rating changes
- Automatic handle detection for logged-in users
- Codeforces API integration for standings
- Elo-based rating calculation algorithm
- Chrome/Edge extension support (Manifest V3)
- Dynamic ES module imports in content script

### Features
- Shows current rating, predicted delta, and new rating
- Color-coded delta (green for positive, red for negative)
- Caching for API responses
- Top 500 participants support
- Responsive error handling

### Known Limitations
- Rating calculations are approximate
- Only processes top 500 participants by default
- Requires being logged into Codeforces
- Icon files are placeholders

[0.1.0]: https://github.com/priyanshuraj27/CF-Rater
