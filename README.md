# Kellington & Laura's Wedding Website 💕

A beautiful, bilingual (English/Portuguese) wedding website inspired by Florida's natural beauty, featuring moss-covered oak trees and a casual, fun atmosphere.

## Features

- **Bilingual Support**: Full English and Portuguese translations with flag-based language selection
- **Florida Nature Theme**: Moss-covered trees and natural green color palette
- **Responsive Design**: Works perfectly on desktop and mobile devices
- **Music Request System**: Spotify-powered autocomplete for song requests with extensive USA and Brazilian catalog
- **Interactive Elements**: 
  - Language selection modal on first visit
  - Smooth scrolling navigation
  - Photo gallery with lightbox
  - RSVP form with local storage
  - Floating hearts animation
  - Parallax hero section

## Wedding Details

- **Couple**: Kellington & Laura
- **Date**: April 24-27, 2026 (Ceremony on April 25th)
- **Location**: 11450 Nellie Oaks Bend, Clermont, FL 34711, USA
- **Style**: Non-traditional weekend celebration at an Airbnb

## File Structure

```
wedding/
├── index.html          # Main HTML file
├── styles.css          # All styling and responsive design
├── script.js           # JavaScript functionality
├── README.md           # This file
└── images/
    ├── couple/         # Photos of Kellington & Laura
    ├── airbnb/         # Photos of the wedding venue
    └── leaderboard.png # Additional image
```

## Setup Instructions

### Basic Setup
1. **Clone or Download**: Get all files in the same directory
2. **Install Dependencies**: 
   ```bash
   npm install
   ```
3. **Configure Spotify API** (for music requests):
   - Copy `.env.example` to `.env`
   - Get Spotify credentials from https://developer.spotify.com/dashboard/applications
   - Add your `SPOTIFY_CLIENT_ID` and `SPOTIFY_CLIENT_SECRET` to `.env`
4. **Start the Server**:
   ```bash
   node server.js
   ```
5. **Open**: Navigate to `http://localhost:3000` in your browser

### Alternative (Static Only)
For basic functionality without music requests:
   ```bash
   # Using Python
   python -m http.server 8000
   
   # Using Node.js
   npx serve .
   
   # Using PHP
   php -S localhost:8000
   ```

## Features Breakdown

### Language System
- Automatic language detection on first visit
- Persistent language preference storage
- Flag-based language switcher in navigation
- Complete translation of all content

### Design Elements
- **Color Palette**: Florida-inspired greens (#2d5016, #dde5de, #8b9d83)
- **Typography**: Playfair Display for headings, Inter for body text
- **Layout**: Single-page design with smooth scrolling sections

### Sections
1. **Hero**: Names, date, location with animated background
2. **Our Story**: Casual, funny description of the non-traditional wedding
3. **Details**: Wedding weekend information with icons
4. **Gallery**: Photo showcase of couple and venue
5. **RSVP**: Interactive form with validation
6. **Footer**: Simple closing message

### Interactive Features
- Mobile-responsive hamburger menu
- Gallery lightbox for photo viewing
- RSVP form with local storage
- Floating hearts animation
- Parallax scrolling effects
- Smooth section transitions

## Customization

### Adding More Photos
1. Add images to the appropriate folder (`images/couple/` or `images/airbnb/`)
2. Update the gallery section in `index.html`
3. Ensure images are optimized for web (recommended: < 1MB each)

### Changing Colors
Update CSS variables in `styles.css`:
```css
:root {
    --primary-green: #2d5016;
    --light-green: #dde5de;
    --moss-green: #8b9d83;
    /* ... other colors */
}
```

### Adding Translations
Update the `data-en` and `data-pt` attributes in HTML elements, or modify the JavaScript translation system in `script.js`.

## Browser Support

- Chrome 60+
- Firefox 60+
- Safari 12+
- Edge 79+

## Performance

- Optimized images with lazy loading
- Minimal JavaScript for fast loading
- CSS animations with hardware acceleration
- Mobile-first responsive design

## Contact

For questions about the wedding or website, contact Kellington & Laura! 🎉

---

*Built with love for a non-traditional celebration in beautiful Florida* 🌴
