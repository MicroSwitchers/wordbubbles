# Word Bubbling - PWA Setup Guide

## Quick Start

1. **Icons**: Already included. (`generate-icons.html` makes the older icon design, so it is not needed.)
2. **Deploy**: Upload all files to your web server
3. **Access**: Visit the app on your phone and use "Add to Home Screen"

## Files Structure

- `index.html` - Main application
- `manifest.json` - PWA manifest
- `service-worker.js` - Service worker for offline support and updates
- `generate-icons.html` - Generator for the older icon design (not needed)
- `icon-192.png` - App icon (192x192)
- `icon-512.png` - App icon (512x512)
- `icon-maskable-512.png` - App icon for Android, which cuts it to different shapes
- `apple-touch-icon.png` - App icon for iPhone and iPad

## How to Deploy Updates

When you make changes to the app and want users to receive the update:

1. **Update the version** in `service-worker.js`:
   ```javascript
   const CACHE_NAME = CACHE_PREFIX + 'v1.3.1'; // Increment version
   ```

2. **Upload the changed files** to your server

3. **Users will see an update banner** the next time they visit the app

4. **They click "Update Now"** and the app reloads with the new version

## Important Notes

### Hosting Location
All paths are relative, so the app works from the root of a site or from any sub-folder without changes.

### Offline Use
After the first visit with an internet connection, the app (including its fonts and PNG export) works offline. If you change the font link in `index.html`, change `FONTS_URL` in `service-worker.js` to match.

### Testing Locally
- Use a local server (not `file://`): `python -m http.server 8000`
- Service workers require HTTPS in production (localhost is exempt)

### Mobile Responsive Features
- Touch-optimized controls (minimum 44px touch targets)
- Responsive text sizing for small screens
- Collapsible controls panel on mobile
- Support for both portrait and landscape orientations

## Updating the App

### To release a new version:

1. Make your code changes in `index.html`
2. Increment the version in `service-worker.js`:
   ```javascript
   const CACHE_NAME = CACHE_PREFIX + 'v1.3.2'; // New version
   ```
3. Deploy to your server
4. Users will automatically be notified of the update

## Browser Support

- ✅ Chrome/Edge (Mobile & Desktop)
- ✅ Safari (Mobile & Desktop)
- ✅ Firefox (Mobile & Desktop)
- ✅ Samsung Internet

## Troubleshooting

**Update not showing?**
- Clear browser cache
- Unregister service worker in DevTools > Application > Service Workers
- Check console for errors

**Icons not appearing?**
- Ensure all four icon files are uploaded
- Verify paths in `manifest.json` match your server structure
- Icons must be square PNG files

**App won't install?**
- Requires HTTPS (except localhost)
- Manifest must be valid JSON
- Icons must be accessible
