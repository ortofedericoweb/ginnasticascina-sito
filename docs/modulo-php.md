# Modulo "Prenota una lezione di prova": configurazione su Hostinger

Il modulo invia a `/invia.php`, che spedisce una email alla casella del dominio via SMTP.
La password SMTP **non sta nel sito né nel repository**: va in un file sul server, fuori da `public_html`.
Lo crei tu da hPanel; Claude non la vede mai.

## 1. Crea la casella email (se non c'è)

hPanel → Email → crea ad esempio `info@ginnasticascina.it` (o usa una casella esistente del dominio).

## 2. Crea il file di configurazione

hPanel → File Manager → vai nella cartella **sopra** `public_html` (la cartella del dominio, quella che contiene `public_html`).
Crea un file chiamato `gc-config.php` con questo contenuto, mettendo i tuoi dati:

```php
<?php
return [
    'smtp_host' => 'smtp.hostinger.com',
    'smtp_port' => 465,
    'smtp_user' => 'info@ginnasticascina.it',   // casella che invia
    'smtp_pass' => 'LA-PASSWORD-DELLA-CASELLA',  // la scrivi solo qui, sul server
    'from'      => 'info@ginnasticascina.it',    // uguale a smtp_user
    'to'        => 'info@ginnasticascina.it',    // dove arrivano le richieste
];
```

Struttura attesa:

```
domains/ginnasticascina.it/
├── gc-config.php      ← qui (non raggiungibile dal web)
└── public_html/
    ├── index.html
    ├── invia.php
    └── ...
```

## 3. Prova

Compila il modulo sul sito. Devi finire su `/grazie/` e ricevere la email con oggetto
"Lezione di prova: <corso> - <nome>". Rispondendo alla email rispondi direttamente a chi ha scritto (se ha lasciato l'email).

Se compare "Il modulo non è ancora configurato", il file `gc-config.php` non è nel posto giusto.
Se compare "Non siamo riusciti a inviare la richiesta", controlla utente e password: l'errore preciso è nel log PHP
(hPanel → Avanzate → Log errori), riga che inizia con `[gc-modulo]`.

## Protezioni attive

- Campo trappola invisibile: i bot che lo compilano ricevono "ok" ma nessuna email parte.
- Controllo del tempo: invii fatti in meno di 3 secondi dall'apertura della pagina vengono scartati.
- Limite: massimo 5 richieste all'ora per indirizzo IP (si salva solo un'impronta cifrata, cancellata dopo un'ora).
- Accetta solo invii provenienti dal sito stesso.
- Funziona anche con JavaScript disattivato (reindirizza a `/grazie/`).

Richiede PHP 8.0 o superiore (hPanel → Avanzate → Configurazione PHP).
