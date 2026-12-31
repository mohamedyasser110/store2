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

function listSections(PDO $pdo): array
{
    $stmt = $pdo->query('SELECT id, name, sort_order FROM sections ORDER BY sort_order ASC, id ASC');
    return array_map(static function (array $row): array {
        return [
            'id'         => (int)$row['id'],
            'name'       => $row['name'],
            'sortOrder'  => (int)$row['sort_order'],
        ];
    }, $stmt->fetchAll());
}

try {
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        echo json_encode(['success' => true, 'sections' => listSections(db())]);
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

    $input  = json_decode(file_get_contents('php://input'), true);
    $action = (string)($input['action'] ?? '');

    if ($action === 'create') {
        $name = trim((string)($input['name'] ?? ''));
        if ($name === '') {
            http_response_code(422);
            echo json_encode(['success' => false, 'message' => 'Section name is required.']);
            exit;
        }
        $sort = (int)($input['sortOrder'] ?? 0);
        $stmt = db()->prepare('INSERT INTO sections (name, sort_order) VALUES (?, ?)');
        $stmt->execute([$name, $sort]);
    } elseif ($action === 'update') {
        $id   = (int)($input['id'] ?? 0);
        $name = trim((string)($input['name'] ?? ''));
        if ($id <= 0 || $name === '') {
            http_response_code(422);
            echo json_encode(['success' => false, 'message' => 'id and name are required.']);
            exit;
        }
        $sort = (int)($input['sortOrder'] ?? 0);
        $stmt = db()->prepare('UPDATE sections SET name = ?, sort_order = ? WHERE id = ?');
        $stmt->execute([$name, $sort, $id]);
    } elseif ($action === 'delete') {
        $id = (int)($input['id'] ?? 0);
        if ($id <= 0) {
            http_response_code(422);
            echo json_encode(['success' => false, 'message' => 'id is required.']);
            exit;
        }
        $stmt = db()->prepare('DELETE FROM sections WHERE id = ?');
        $stmt->execute([$id]);
    } else {
        http_response_code(422);
        echo json_encode(['success' => false, 'message' => 'Unknown action.']);
        exit;
    }

    echo json_encode(['success' => true, 'sections' => listSections(db())]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Server error, please try again later.']);
}
