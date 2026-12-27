# Bahasa Drill

Offline app to learn Indonesian. All source is in `app/src/main/assets`:

- `index.html`: practice page and layout
- `journey.js`, `journey.css`: map, lessons, review, timeline, logbook
- `crew.js`: scoreboard and notifications (server in `server/`)
- `data/*.js`: lesson content, one file per stop

Every push to `main` builds a signed `bahasa-drill.apk` and puts it under **Releases**.
Install it over the old version; progress is kept.

The same page is also published as a website (for iPhone) with GitHub Pages; see `web/`.

The build needs one repository secret, `BAHASAKEY` (base64 of the PKCS12 key). Keep a copy:
without the same key, Android refuses updates and the app must be reinstalled.
