# Hochzeits-Landingpage 💍

Statische Seite auf **Cloudflare Pages** mit RSVP-Formular. Die Antworten landen in einer **Cloudflare D1**-Datenbank.

| Pfad          | Was                                              |
|---------------|--------------------------------------------------|
| `/`           | Landingpage + Rückmeldung für mehrere Personen (Essen: Fleisch/Fisch/Vegetarisch/Kein Essen) |
| `/admin`      | Übersicht pro Person: Zusagen, Kinder, Essen (Passwort nötig) + CSV |

## Live
- Seite: https://carla-und-andi.pages.dev
- Admin: https://carla-und-andi.pages.dev/admin
- QR-Code für die Einladung: `qr/qr-rueckmeldung.svg` (Druck) bzw. `.png`

## Texte anpassen
Alles steht in `public/index.html`. Platzhalter in `[ECKIGEN KLAMMERN]` (Hotels, Geschenk, Parken, Dresscode) noch ausfüllen.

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
