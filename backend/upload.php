<?php
declare(strict_types=1);

require __DIR__ . '/config.php';
cors();

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed.']);
    exit;
}

if (!isset($_COOKIE['noviq_auth']) || $_COOKIE['noviq_auth'] !== '1') {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized.']);
    exit;
}

$uploadDir = __DIR__ . '/uploads';
if (!is_dir($uploadDir) && !mkdir($uploadDir, 0775, true)) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Could not create uploads directory.']);
    exit;
}

$allowed = [
    'images' => ['jpg', 'jpeg', 'png', 'gif', 'webp', 'avif', 'svg'],
    'videos' => ['mp4', 'webm', 'mov', 'ogv', 'm4v'],
];

if (!isset($_FILES['file']) || $_FILES['file']['error'] !== UPLOAD_ERR_OK) {
    http_response_code(422);
    echo json_encode(['success' => false, 'message' => 'A file is required.']);
    exit;
}

$file    = $_FILES['file'];
$name    = basename($file['name']);
$ext     = strtolower(pathinfo($name, PATHINFO_EXTENSION));
$category = '';

foreach ($allowed as $type => $exts) {
    if (in_array($ext, $exts, true)) {
        $category = $type;
        break;
    }
}

if ($category === '') {
    http_response_code(422);
    echo json_encode(['success' => false, 'message' => 'Unsupported file type. Allowed: ' . json_encode($allowed)]);
    exit;
}

if ($file['size'] > 250 * 1024 * 1024) {
    http_response_code(422);
    echo json_encode(['success' => false, 'message' => 'File is too large (max 250MB).']);
    exit;
}

$filename = bin2hex(random_bytes(8)) . '.' . $ext;
$dest     = $uploadDir . '/' . $filename;

if (!move_uploaded_file($file['tmp_name'], $dest)) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Could not store the file.']);
    exit;
}

echo json_encode([
    'success'  => true,
    'category' => $category,
    'name'     => $filename,
    'path'     => '/uploads/' . $filename,
    'url'      => '/uploads/' . $filename,
]);