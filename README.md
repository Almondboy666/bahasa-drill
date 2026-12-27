# Bahasa Drill

Offline Android app around one page: `app/src/main/assets/index.html`.

Every push to `main` builds a signed `bahasa-drill.apk` and puts it under **Releases**.
Install it over the old version; progress is kept.

The same page is also published as a website (for iPhone) with GitHub Pages; see `web/`.

The build needs one repository secret, `BAHASAKEY` (base64 of the PKCS12 key). Keep a copy:
without the same key, Android refuses updates and the app must be reinstalled.
