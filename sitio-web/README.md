# NurseVerse AI – Sitio web (PWA)

Archivos publicados en https://nurseverseai.netlify.app (descargados del sitio en vivo el 10 de diciembre de 2026).
La app Android de `../app-android` es esta misma web empaquetada con PWABuilder.

- `index.html`, `auth.js`, `auth.css`: la app.
- `firebase-config.js`: configuración web de Firebase (proyecto `nurseverse-d6a23`). Estos valores son públicos por diseño; la seguridad la dan las reglas de Firestore y los dominios autorizados.
- `manifest.webmanifest`, `sw.js`, íconos: lo necesario para que funcione como app instalable.
- `.well-known/assetlinks.json`: vincula el sitio con la app Android `nurseverseai.myapp`.
- `privacidad.html`, `terminos.html`, `eliminar-cuenta.html`: páginas legales que pide Google Play.

**No incluido:** las reglas de Firestore (`firestore.rules`) ni la configuración de Netlify, porque no se publican en el sitio.
