<?php
declare(strict_types=1);

require __DIR__ . '/config.php';
cors();
header('Cache-Control: no-store, max-age=0');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

function isAuthed(): bool
{
    return isset($_COOKIE['noviq_auth']) && $_COOKIE['noviq_auth'] === '1';
}

try {
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        $key = trim((string)($_GET['key'] ?? 'classic'));
        $stmt = db()->prepare('SELECT setting_value FROM site_settings WHERE setting_key = ? LIMIT 1');
        $stmt->execute([$key]);
        $row = $stmt->fetch();
        echo json_encode([
            'success' => true,
            'key'     => $key,
            'data'    => $row ? json_decode($row['setting_value'], true) : null,
        ]);
        exit;
    }

    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        http_response_code(405);
        echo json_encode(['success' => false, 'message' => 'Method not allowed.']);
        exit;
    }

    if (!isAuthed()) {
        http_response_code(401);
        echo json_encode(['success' => false, 'message' => 'Unauthorized.']);
        exit;
    }

    $input = json_decode(file_get_contents('php://input'), true);
    $key   = trim((string)($input['key'] ?? 'classic'));
    $data  = $input['data'] ?? null;

    if ($key === '' || !is_array($data)) {
        http_response_code(422);
        echo json_encode(['success' => false, 'message' => 'key and data are required.']);
        exit;
    }

    $json = json_encode($data, JSON_UNESCAPED_UNICODE);
    $stmt = db()->prepare(
        'INSERT INTO site_settings (setting_key, setting_value) VALUES (?, ?)
         ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)'
    );
    $stmt->execute([$key, $json]);

    echo json_encode(['success' => true, 'key' => $key]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Server error, please try again later.']);
}