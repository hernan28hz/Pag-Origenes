<?php
/**
 * Recepción de solicitudes comerciales (equivalente PHP de la antigua ruta
 * /api/contact de Next.js, para hosting PHP/HTML).
 *
 * Envía un correo al equipo comercial mediante la API HTTP de Resend.
 * Credenciales en api/config.php (copiar de config.example.php).
 * Si faltan, responde 503 { error: "not_configured" }: no se simula ningún envío.
 */

header('Content-Type: application/json; charset=utf-8');
header('X-Robots-Tag: noindex');

function reply(int $status, array $data): void {
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    reply(405, ['error' => 'method_not_allowed']);
}

$body = json_decode(file_get_contents('php://input'), true);
if (!is_array($body)) reply(400, ['error' => 'invalid_json']);

// Honeypot: los bots rellenan el campo oculto. Se responde OK sin enviar.
if (isset($body['website']) && is_string($body['website']) && trim($body['website']) !== '') {
    reply(200, ['ok' => true]);
}

$LIMITS = [
    'name' => 120, 'company' => 160, 'country' => 80, 'email' => 160, 'phone' => 40,
    'origin' => 60, 'variety' => 40, 'volume' => 120, 'message' => 4000,
];
$REQUIRED = ['name', 'company', 'country', 'email'];
$LABELS = [
    'name' => 'Nombre', 'company' => 'Empresa', 'country' => 'País', 'email' => 'Correo',
    'phone' => 'Teléfono', 'origin' => 'Origen de interés', 'variety' => 'Variedad',
    'volume' => 'Volumen requerido', 'message' => 'Mensaje', 'locale' => 'Idioma del sitio',
];

$data = [];
foreach ($LIMITS as $key => $max) {
    $v = isset($body[$key]) && is_string($body[$key]) ? trim($body[$key]) : '';
    if (mb_strlen($v, 'UTF-8') > $max) reply(400, ['error' => 'too_long', 'field' => $key]);
    $data[$key] = $v;
}
$data['locale'] = (isset($body['locale']) && $body['locale'] === 'en') ? 'en' : 'es';

$missing = array_values(array_filter($REQUIRED, fn($k) => $data[$k] === ''));
if ($missing) reply(400, ['error' => 'missing', 'fields' => $missing]);
if (!preg_match('/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/u', $data['email'])) reply(400, ['error' => 'email']);
if (!isset($body['consent']) || $body['consent'] !== true) reply(400, ['error' => 'consent']);

$config = is_file(__DIR__ . '/config.php') ? require __DIR__ . '/config.php' : [];
$apiKey = $config['RESEND_API_KEY'] ?? '';
$to     = $config['CONTACT_TO_EMAIL'] ?? '';
$from   = $config['CONTACT_FROM_EMAIL'] ?? '';
if (!$apiKey || !$to || !$from) reply(503, ['error' => 'not_configured']);

$esc = fn(string $s) => htmlspecialchars($s, ENT_QUOTES, 'UTF-8');
$rows = '';
$text = [];
foreach ($LABELS as $k => $label) {
    if (($data[$k] ?? '') === '') continue;
    $rows .= '<tr><td style="padding:6px 12px 6px 0;color:#6f6253;vertical-align:top">' . $label
          . '</td><td style="padding:6px 0">' . nl2br($esc($data[$k])) . '</td></tr>';
    $text[] = "$label: {$data[$k]}";
}

$payload = json_encode([
    'from'     => $from,
    'to'       => array_values(array_filter(array_map('trim', explode(',', $to)))),
    'reply_to' => $data['email'],
    'subject'  => "Solicitud de muestra — {$data['company']} ({$data['country']})",
    'html'     => '<h2 style="font-family:Georgia,serif">Nueva solicitud comercial</h2>'
                . '<table style="font-family:Arial,sans-serif;font-size:14px">' . $rows . '</table>',
    'text'     => implode("\n", $text),
], JSON_UNESCAPED_UNICODE);

$ch = curl_init('https://api.resend.com/emails');
curl_setopt_array($ch, [
    CURLOPT_POST           => true,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT        => 15,
    CURLOPT_HTTPHEADER     => ["Authorization: Bearer $apiKey", 'Content-Type: application/json'],
    CURLOPT_POSTFIELDS     => $payload,
]);
$res = curl_exec($ch);
$status = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$err = curl_error($ch);
curl_close($ch);

if ($res === false || $status < 200 || $status >= 300) {
    error_log("Resend error $status $err " . (is_string($res) ? $res : ''));
    reply(502, ['error' => 'send_failed']);
}
reply(200, ['ok' => true]);
