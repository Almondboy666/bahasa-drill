# Bahasa Drill

Offline Android app around one page: `app/src/main/assets/index.html`.

Every push to `main` builds a signed `bahasa-drill.apk` and puts it under **Releases**.
Install it over the old version; progress is kept.

The build needs one repository secret, `SIGNING_KEY` (base64 of the PKCS12 key). Keep a copy:
without the same key, Android refuses updates and the app must be reinstalled.
