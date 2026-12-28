# Hochzeits-Landingpage 💍

Statische Seite auf **Cloudflare Pages** mit RSVP-Formular. Die Antworten landen in einer **Cloudflare D1**-Datenbank.

| Pfad          | Was                                              |
|---------------|--------------------------------------------------|
| `/`           | Landingpage mit Countdown, Ablauf, Ort und RSVP  |
| `/admin.html` | Übersicht aller Antworten (Passwort nötig) + CSV |

## Texte anpassen
Alles steht in `public/index.html`. Die Stellen sind mit `✏️` markiert.

## Lokal starten
```bash
npm install
echo 'ADMIN_PASSWORD=test123' > .dev.vars
npm run dev        # → http://localhost:8788
```

## Deployment
Jeder Push auf `main` deployt automatisch über GitHub Actions (`.github/workflows/deploy.yml`).

Benötigte GitHub-Secrets: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`.
Das Admin-Passwort ist als Secret `ADMIN_PASSWORD` im Cloudflare-Pages-Projekt hinterlegt.
