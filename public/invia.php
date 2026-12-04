<?php
/**
 * Modulo "Prenota una lezione di prova" -> email alla casella del dominio via SMTP.
 *
 * La configurazione (con la password SMTP) NON sta qui: sta in un file fuori da public_html,
 * creato da Federico sul server. Vedi docs/modulo-php.md.
 *   percorso: <cartella sopra public_html>/gc-config.php
 */
declare(strict_types=1);
date_default_timezone_set('Europe/Rome');

const MAX_PER_ORA = 5;      // invii per IP all'ora
const MIN_SECONDI = 3;      // un umano non compila il modulo in meno di 3 secondi

$wantsJson = str_contains($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json');

function rispondi(bool $ok, string $errore = '', int $code = 200): void
{
    global $wantsJson;
    http_response_code($ok ? 200 : $code);
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    if ($wantsJson) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode($ok ? ['ok' => true] : ['ok' => false, 'error' => $errore], JSON_UNESCAPED_UNICODE);
    } elseif ($ok) {
        header('Location: /grazie/', true, 303);
    } else {
        header('Content-Type: text/html; charset=utf-8');
        echo '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width">'
            . '<title>Invio non riuscito</title><body style="font-family:system-ui;padding:2rem;max-width:40rem">'
            . '<h1>Invio non riuscito</h1><p>' . htmlspecialchars($errore) . '</p>'
            . '<p>Torna indietro e riprova, oppure chiamaci allo <a href="tel:+39050700022">050 700022</a>.</p>'
            . '<p><a href="/contatti/">Torna al modulo</a></p></body>';
    }
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    rispondi(false, 'Metodo non consentito.', 405);
}

// Accetta solo invii dal sito stesso
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$host = $_SERVER['HTTP_HOST'] ?? '';
if ($origin !== '' && parse_url($origin, PHP_URL_HOST) !== $host) {
    rispondi(false, 'Richiesta non valida.', 403);
}

// Campo trappola: se compilato è un bot. Rispondiamo "ok" per non dargli indizi.
if (trim((string)($_POST['sito_web'] ?? '')) !== '') {
    rispondi(true);
}

// Controllo del tempo (solo se il browser ha eseguito il JavaScript del modulo)
$ts = (int)($_POST['ts'] ?? 0);
if ($ts > 0 && (time() * 1000 - $ts) < MIN_SECONDI * 1000) {
    rispondi(true);
}

// Limite di invii per IP: si salva solo un'impronta cifrata, cancellata dopo un'ora
$ip = $_SERVER['REMOTE_ADDR'] ?? '0';
$dir = sys_get_temp_dir() . '/gc-modulo';
if (!is_dir($dir)) {
    @mkdir($dir, 0700, true);
}
$file = $dir . '/' . hash('sha256', $ip . '|gc-salt-2026') . '.json';
$ora = time();
$invii = is_file($file) ? (json_decode((string)@file_get_contents($file), true) ?: []) : [];
$invii = array_values(array_filter($invii, fn($t) => $t > $ora - 3600));
if (count($invii) >= MAX_PER_ORA) {
    rispondi(false, 'Hai inviato troppe richieste. Riprova tra un’ora.', 429);
}
// Pulizia dei file vecchi (ogni tanto)
if (random_int(1, 20) === 1) {
    foreach (glob($dir . '/*.json') ?: [] as $f) {
        if (filemtime($f) < $ora - 3600) {
            @unlink($f);
        }
    }
}

// Lettura e controllo dei campi
function campo(string $k, int $max): string
{
    $v = (string)($_POST[$k] ?? '');
    $v = str_replace(["\r", "\0"], '', $v);
    $v = trim(preg_replace('/[^\P{C}\n\t]/u', '', $v) ?? '');
    return mb_substr($v, 0, $max);
}
$nome = campo('nome', 80);
$telefono = campo('telefono', 20);
$email = campo('email', 120);
$corso = campo('corso', 60);
$perChi = campo('per_chi', 40);
$eta = campo('eta', 3);
$quando = campo('quando', 20);
$messaggio = campo('messaggio', 1500);
$privacy = ($_POST['privacy'] ?? '') === '1';

$errori = [];
if (mb_strlen($nome) < 2) $errori[] = 'il nome';
if (!preg_match('/^[0-9+ ()\/.\-]{6,20}$/', $telefono) || strlen(preg_replace('/\D/', '', $telefono)) < 6) $errori[] = 'il telefono';
if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) $errori[] = 'l’email';
if ($corso === '') $errori[] = 'il corso';
if ($eta !== '' && !ctype_digit($eta)) $errori[] = 'l’età';
if (!$privacy) $errori[] = 'il consenso privacy';
if ($errori) {
    rispondi(false, 'Controlla ' . implode(', ', $errori) . '.', 422);
}
// Nessuna riga di intestazione nei campi che finiscono negli header
foreach ([$nome, $email] as $v) {
    if (preg_match('/[\r\n]/', $v)) rispondi(false, 'Richiesta non valida.', 400);
}

// Configurazione fuori da public_html
$cfgPath = dirname($_SERVER['DOCUMENT_ROOT'] ?: __DIR__) . '/gc-config.php';
if (!is_file($cfgPath)) {
    error_log('[gc-modulo] manca ' . $cfgPath);
    rispondi(false, 'Il modulo non è ancora configurato.', 500);
}
$cfg = require $cfgPath;

// Composizione della email
$righe = [
    'Nuova richiesta di lezione di prova dal sito',
    '',
    'Nome:       ' . $nome,
    'Telefono:   ' . $telefono,
    'Email:      ' . ($email ?: '-'),
    'Corso:      ' . $corso,
    'Per chi:    ' . ($perChi ?: '-'),
    'Età:        ' . ($eta ?: '-'),
    'Richiamare: ' . ($quando ?: '-'),
    '',
    'Messaggio:',
    $messaggio ?: '-',
    '',
    '---',
    'Inviata il ' . date('d/m/Y H:i') . ' dal modulo di ginnasticascina.it',
];
$corpo = implode("\r\n", $righe);
$oggetto = 'Lezione di prova: ' . $corso . ' - ' . $nome;

// Ogni tentativo valido conta per il limite orario
$invii[] = $ora;
@file_put_contents($file, json_encode($invii), LOCK_EX);

try {
    smtp_invia($cfg, $cfg['to'], $oggetto, $corpo, $email ?: null, $nome);
} catch (Throwable $e) {
    error_log('[gc-modulo] ' . $e->getMessage());
    rispondi(false, 'Non siamo riusciti a inviare la richiesta.', 502);
}
rispondi(true);

/* ------------------------------------------------------------------------ */
/* Client SMTP minimo (SSL su 465 o STARTTLS su 587), senza librerie esterne */
/* ------------------------------------------------------------------------ */
function smtp_invia(array $c, string $to, string $subject, string $body, ?string $replyTo, string $replyName): void
{
    $port = (int)($c['smtp_port'] ?? 465);
    $remote = ($port === 465 ? 'ssl://' : 'tcp://') . $c['smtp_host'] . ':' . $port;
    $ctx = stream_context_create(['ssl' => ['verify_peer' => true, 'verify_peer_name' => true]]);
    $s = @stream_socket_client($remote, $errno, $errstr, 15, STREAM_CLIENT_CONNECT, $ctx);
    if (!$s) throw new RuntimeException("Connessione SMTP fallita: $errstr ($errno)");
    stream_set_timeout($s, 15);

    $read = function () use ($s): string {
        $data = '';
        while (($line = fgets($s, 515)) !== false) {
            $data .= $line;
            if (strlen($line) < 4 || $line[3] === ' ') break;
        }
        return $data;
    };
    $cmd = function (string $line, array $expect) use ($s, $read): string {
        if ($line !== '') fwrite($s, $line . "\r\n");
        $r = $read();
        if (!in_array((int)substr($r, 0, 3), $expect, true)) {
            $safe = str_starts_with($line, 'AUTH') || strlen($line) > 60 ? '[nascosto]' : $line;
            throw new RuntimeException("SMTP '$safe' -> " . trim($r));
        }
        return $r;
    };

    $me = preg_replace('/:\d+$/', '', $_SERVER['HTTP_HOST'] ?? 'localhost');
    // Senza cifratura solo per le prove in locale
    $plain = !empty($c['solo_test_locale']) && $c['smtp_host'] === '127.0.0.1';
    $cmd('', [220]);
    $cmd("EHLO $me", [250]);
    if ($port !== 465 && !$plain) {
        $cmd('STARTTLS', [220]);
        if (!stream_socket_enable_crypto($s, true, STREAM_CRYPTO_METHOD_TLS_CLIENT)) throw new RuntimeException('STARTTLS fallito');
        $cmd("EHLO $me", [250]);
    }
    $cmd('AUTH LOGIN', [334]);
    $cmd(base64_encode($c['smtp_user']), [334]);
    $cmd(base64_encode($c['smtp_pass']), [235]);
    $from = $c['from'] ?? $c['smtp_user'];
    $cmd("MAIL FROM:<$from>", [250]);
    $cmd("RCPT TO:<$to>", [250, 251]);
    $cmd('DATA', [354]);

    $enc = fn(string $t) => '=?UTF-8?B?' . base64_encode($t) . '?=';
    $headers = [
        'Date: ' . date(DATE_RFC2822),
        'From: ' . $enc('Sito Ginnasticascina') . " <$from>",
        "To: <$to>",
        'Subject: ' . $enc($subject),
        'Message-ID: <' . bin2hex(random_bytes(12)) . '@' . $me . '>',
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=UTF-8',
        'Content-Transfer-Encoding: base64',
    ];
    if ($replyTo) $headers[] = 'Reply-To: ' . $enc($replyName) . " <$replyTo>";
    $msg = implode("\r\n", $headers) . "\r\n\r\n" . chunk_split(base64_encode($body));
    fwrite($s, $msg . "\r\n.\r\n");
    $cmd('', [250]);
    $cmd('QUIT', [221]);
    fclose($s);
}
