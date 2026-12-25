# FocusGhar

A calm, mobile-first study PWA for a Nepal Class 10 / SEE student.

## Run locally
Because this app uses ES modules, serve the folder over localhost (not `file://`).

```bash
python -m http.server 8000
```
Open http://localhost:8000.

## Deploy free
1. Create a GitHub repository and upload these files.
2. In repository Settings → Pages, choose Deploy from a branch, `main`, `/root`.
3. Open the Pages URL in Chrome/Edge. Use the browser's Install app option.
4. Use HTTPS (GitHub Pages supplies it) for service workers and PWA install.

## Important notes
- Study data is stored locally in IndexedDB. Export backups before clearing browser data or changing devices.
- YouTube search needs your own YouTube Data API v3 key. Add it in Settings. Restrict the key in Google Cloud Console to YouTube Data API v3 and your deployed site. YouTube search consumes quota. Pasting a video URL does not require the API key.
- The BS calendar uses `bikram-sambat-ts` 0.3.0 via an ESM CDN import. It uses a real lookup dataset for month lengths and conversion (not a month-length formula). The CDN module must be fetched once while online; the app's service worker then caches same-origin assets only. For fully offline calendar startup, vendor the package's published browser bundle into this project and add it to the service worker cache.
- Test case: the calendar engine's documented conversion supports `adToBs(new Date(2026, 3, 14))` → `{year:2083, month:1, day:1}`. Check this in the browser console.
- Calendar events and holidays are user-entered. No public holidays are invented.
- The language control is a visible preference toggle, but full Nepali translations are not yet included.
- This is a static front-end app. It has no login, server, ads, analytics, or paid service.
