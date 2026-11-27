JARVIS 3.8 FLASH — COMPLETE WEB APP SOURCE

This package is the complete updated JARVIS 3.8 FLASH PWA source: index.html, app.js, style.css, manifest.json and sw.js.

IMPORTANT VERSION / AI ENGINE DISTINCTION
- The app/product name shown throughout the interface is JARVIS 3.8 FLASH.
- The app calls Google's Gemini API for AI answers. In this build the configured provider model ID is gemini-2.5-flash. That provider model ID is NOT the JARVIS app version. JARVIS 3.8 FLASH is not a Google model ID and cannot be selected as a Gemini API model.

FEATURES
- Mobile-first JARVIS 3.8 FLASH interface
- Voice input in supported Android Chrome browsers (English India)
- Spoken responses using Android text-to-speech
- Local commands: time/date, open supported web apps, Google search, save notes, trading journal, help, dialler
- Optional Gemini AI chat
- Local notes and trading journal stored in browser local storage
- Improved API error handling and safer DOM text rendering

SETUP ON ANDROID
1. Extract this ZIP.
2. Host the contents of the JARVIS_Android_Starter folder on an HTTPS static host (for example GitHub Pages, Netlify or Cloudflare Pages).
3. Open the hosted URL in Chrome on Android.
4. Open Settings and paste your Gemini API key. Keep it private.
5. Allow microphone permission when prompted.
6. Chrome menu > Add to Home screen / Install app.

LIMITATIONS
- This is a PWA source package, not a signed APK.
- Speech recognition depends on browser and Android speech-service support.
- Browser shortcuts open web destinations; installed-app launching is device/browser dependent.
- No always-listening wake word or background phone control.
- The API key is stored in this browser's local storage and is suitable only for a personal prototype on a device you control. A public release needs a secure backend.
- Trading journal is a local note log, not broker-connected or financial advice.
