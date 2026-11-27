# JARVIS Website

A static browser-based JARVIS starter. It supports typed commands, browser speech recognition where available, and spoken replies using browser text-to-speech.

## Publish with GitHub Pages
1. Put `index.html`, `style.css`, and `app.js` in the repository root (same level as README).
2. Put `pages.yml` in `.github/workflows/`.
3. Commit and push to the `main` branch.
4. In GitHub, open Settings → Pages. If asked for a source, choose GitHub Actions.
5. Open Actions and wait for **Deploy JARVIS Website** to finish successfully.
6. The deployed website URL will appear in the workflow deployment/environment or Settings → Pages.

Voice recognition varies by browser/device and may require an internet connection and microphone permission. This starter is not a full AI chatbot and does not include always-on listening. Do not publish API keys in frontend files.
