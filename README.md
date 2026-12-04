# Ginnasticascina: sito

Sito statico in [Astro](https://astro.build) per la A.S.D. Ginnastica Cascina, pubblicato su Hostinger (public_html), con un solo file PHP per il modulo.

## Comandi

| Comando | Cosa fa |
| --- | --- |
| `npm install` | installa le dipendenze (solo la prima volta) |
| `npm run dev` | sito in locale su http://localhost:4321 con aggiornamento automatico |
| `npm run build` | crea la versione da pubblicare nella cartella `dist/` |
| `npm run preview` | mostra in locale la versione di `dist/` |

Oppure doppio clic su **Avvia Ginnasticascina.cmd**.

## Dove si cambiano i contenuti

- `src/data/site.ts`: telefono, email, indirizzo, orari, social, **corsi** (testi, video, foto, SEO) e **FAQ**.
- `src/pages/`: una pagina per file (`index.astro` è la home, `corsi/[slug].astro` genera le 6 pagine corso).
- `src/content/safeguarding.md`: testo del modello safeguarding.
- `src/assets/foto/`: foto (Astro le converte e ridimensiona da solo).
- `public/media/`: video. Si rigenerano dal materiale originale con `scripts/media.ps1` (serve ffmpeg).

## Pubblicazione su Hostinger

1. `npm run build`
2. Carica **il contenuto** di `dist/` in `public_html` (File Manager o FTP), compreso il file nascosto `.htaccess`.
3. Prima volta: configura il modulo seguendo `docs/modulo-php.md`.

`.htaccess` gestisce https, redirect dai vecchi indirizzi WordPress, cache e intestazioni di sicurezza.

## Scelte tecniche

- Nessun servizio esterno: font, video e immagini sono serviti dal sito. Nessun cookie, nessun banner.
- GSAP e Lenis si caricano solo alla prima interazione; con "riduci movimento" attivo restano spenti e i video non partono.
- Video in AV1 (webm) con ripiego H.264 (mp4), caricati solo quando entrano nello schermo.
