# iPhone app

The Mandarin web app wrapped as a real iPhone app with Capacitor, installed for free with SideStore and a free Apple ID.

- `.github/workflows/iphone.yml` builds it on GitHub's Mac servers whenever the app files change (or from the Actions tab: "Build iPhone app" → Run workflow).
- Each build is published as a GitHub Release with `Mandarin.ipa` and `source.json`.
- In SideStore, add this source once: `https://github.com/jojo593/mandarin/releases/latest/download/source.json`. New builds then show up as updates.
- Words and the teacher's new words still come live from the Google Sheet. Audio recorded after a build plays from the website.
- Free Apple ID limits: apps must be re-signed every 7 days (SideStore does this in the background) and only 3 sideloaded apps at once, SideStore included.
