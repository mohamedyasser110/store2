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

function listProducts(PDO $pdo, ?int $sectionId): array
{
    if ($sectionId !== null) {
        $stmt = $pdo->prepare('SELECT id, section_id, name, type, description, price, compare_at_price, sizes, image, gallery, size_guide_image, sort_order FROM products WHERE section_id = ? ORDER BY sort_order ASC, id ASC');
        $stmt->execute([$sectionId]);
    } else {
        $stmt = $pdo->query('SELECT id, section_id, name, type, description, price, compare_at_price, sizes, image, gallery, size_guide_image, sort_order FROM products ORDER BY sort_order ASC, id ASC');
    }
    return array_map(static function (array $row): array {
        $gallery = $row['gallery'] ? json_decode((string)$row['gallery'], true) : null;
        return [
            'id'             => (int)$row['id'],
            'sectionId'      => $row['section_id'] === null ? null : (int)$row['section_id'],
            'name'           => $row['name'],
            'type'           => $row['type'] ?? '',
            'description'    => $row['description'] ?? '',
            'price'          => (float)$row['price'],
            'compareAtPrice' => $row['compare_at_price'] === null ? null : (float)$row['compare_at_price'],
            'sizes'          => $row['sizes'] ?? '',
            'image'          => $row['image'] ?? '',
            'gallery'        => is_array($gallery) ? array_values(array_filter($gallery, 'is_string')) : [],
            'sizeGuideImage' => $row['size_guide_image'] ?? '',
            'sortOrder'      => (int)$row['sort_order'],
        ];
    }, $stmt->fetchAll());
}

try {
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        $sectionId = isset($_GET['section_id']) && $_GET['section_id'] !== ''
            ? (int)$_GET['section_id']
            : null;
        echo json_encode(['success' => true, 'products' => listProducts(db(), $sectionId)]);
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

    if ($action === 'create' || $action === 'update') {
        $name = trim((string)($input['name'] ?? ''));
        if ($name === '') {
            http_response_code(422);
            echo json_encode(['success' => false, 'message' => 'Product name is required.']);
            exit;
        }
        $sectionId   = isset($input['sectionId']) && $input['sectionId'] !== null && $input['sectionId'] !== ''
            ? (int)$input['sectionId']
            : null;
        $description = (string)($input['description'] ?? '');
        $type        = trim((string)($input['type'] ?? ''));
        $price       = (float)($input['price'] ?? 0);
        $compareAt   = isset($input['compareAtPrice']) && $input['compareAtPrice'] !== null && $input['compareAtPrice'] !== ''
            ? (float)$input['compareAtPrice']
            : null;
        $sizes       = (string)($input['sizes'] ?? '');
        $image       = (string)($input['image'] ?? '');
        $sizeGuide   = (string)($input['sizeGuideImage'] ?? '');
        $sort        = (int)($input['sortOrder'] ?? 0);
        $rawGallery  = $input['gallery'] ?? [];
        $gallery     = is_array($rawGallery)
            ? array_values(array_filter($rawGallery, 'is_string'))
            : [];
        $galleryJson = $gallery ? json_encode($gallery, JSON_UNESCAPED_UNICODE) : null;

        if ($action === 'create') {
            $stmt = db()->prepare('INSERT INTO products (section_id, name, type, description, price, compare_at_price, sizes, image, gallery, size_guide_image, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
            $stmt->execute([$sectionId, $name, $type, $description, $price, $compareAt, $sizes, $image, $galleryJson, $sizeGuide, $sort]);
        } else {
            $id = (int)($input['id'] ?? 0);
            if ($id <= 0) {
                http_response_code(422);
                echo json_encode(['success' => false, 'message' => 'id is required.']);
                exit;
            }
            $stmt = db()->prepare('UPDATE products SET section_id = ?, name = ?, type = ?, description = ?, price = ?, compare_at_price = ?, sizes = ?, image = ?, gallery = ?, size_guide_image = ?, sort_order = ? WHERE id = ?');
            $stmt->execute([$sectionId, $name, $type, $description, $price, $compareAt, $sizes, $image, $galleryJson, $sizeGuide, $sort, $id]);
        }
    } elseif ($action === 'delete') {
        $id = (int)($input['id'] ?? 0);
        if ($id <= 0) {
            http_response_code(422);
            echo json_encode(['success' => false, 'message' => 'id is required.']);
            exit;
        }
        $stmt = db()->prepare('DELETE FROM products WHERE id = ?');
        $stmt->execute([$id]);
    } else {
        http_response_code(422);
        echo json_encode(['success' => false, 'message' => 'Unknown action.']);
        exit;
    }

    echo json_encode(['success' => true, 'products' => listProducts(db(), null)]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Server error, please try again later.']);
}
