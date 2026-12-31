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

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    if (!isAuthed()) {
        http_response_code(401);
        echo json_encode(['success' => false, 'message' => 'Unauthorized.']);
        exit;
    }
    $orders = db()->query('SELECT * FROM orders ORDER BY created_at DESC, id DESC')->fetchAll();
    $itemsStmt = db()->prepare('SELECT * FROM order_items WHERE order_id = ?');
    foreach ($orders as &$order) {
        $orderId = (int)$order['id'];
        $itemsStmt->execute([$orderId]);
        $order['items'] = array_map(static function (array $row): array {
            return [
                'productId' => $row['product_id'] === null ? null : (int)$row['product_id'],
                'name'      => $row['name'],
                'size'      => $row['size'],
                'price'     => (float)$row['price'],
                'qty'       => (int)$row['qty'],
            ];
        }, $itemsStmt->fetchAll());
        unset($order['product_id']);
        $order['id']             = $orderId;
        $order['shippingMethod'] = $order['shipping_method'];
        $order['paymentMethod']  = $order['payment_method'];
        $order['shippingFee']    = (float)$order['shipping_fee'];
        $order['discountAmount'] = (float)$order['discount_amount'];
        $order['subtotal']       = (float)$order['subtotal'];
        $order['total']          = (float)$order['total'];
        $order['receiptImage']   = $order['receipt_image'];
        $order['bolety']         = $order['bolety'];
        $order['carrier']        = $order['carrier'];
        $order['tracking']       = $order['tracking'];
        $order['carrierRef']     = $order['carrier_ref'];
        $order['createdAt']      = $order['created_at'];
        unset(
            $order['shipping_method'],
            $order['payment_method'],
            $order['shipping_fee'],
            $order['discount_amount'],
            $order['receipt_image'],
            $order['carrier_ref'],
            $order['created_at']
        );
    }
    unset($order);
    echo json_encode(['success' => true, 'orders' => $orders]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed.']);
    exit;
}

if (($_POST['action'] ?? '') === 'update') {
    if (!isAuthed()) {
        http_response_code(401);
        echo json_encode(['success' => false, 'message' => 'Unauthorized.']);
        exit;
    }
    $id     = (int)($_POST['id'] ?? 0);
    $status = (string)($_POST['status'] ?? '');
    $bolety = trim((string)($_POST['bolety'] ?? ''));
    if ($id <= 0) {
        http_response_code(422);
        echo json_encode(['success' => false, 'message' => 'id is required.']);
        exit;
    }
    if (!in_array($status, ['pending', 'accept', 'reject'], true)) {
        http_response_code(422);
        echo json_encode(['success' => false, 'message' => 'Invalid status.']);
        exit;
    }
    db()->prepare('UPDATE orders SET status = ?, bolety = ? WHERE id = ?')
        ->execute([$status, $bolety, $id]);
    echo json_encode(['success' => true]);
    exit;
}

$name          = trim((string)($_POST['name'] ?? ''));
$phone         = trim((string)($_POST['phone'] ?? ''));
$email         = trim((string)($_POST['email'] ?? ''));
$address       = trim((string)($_POST['address'] ?? ''));
$city          = trim((string)($_POST['city'] ?? ''));
$notes         = trim((string)($_POST['notes'] ?? ''));
$paymentMethod = (string)($_POST['paymentMethod'] ?? '');
$shippingMethod = (string)($_POST['shippingMethod'] ?? '');

$subtotal       = max(0, (float)($_POST['subtotal'] ?? 0));
$shippingFee    = max(0, (float)($_POST['shippingFee'] ?? 0));
$discountAmount = max(0, (float)($_POST['discountAmount'] ?? 0));
$total          = max(0, (float)($_POST['total'] ?? 0));

if ($name === '' || $phone === '' || $address === '') {
    http_response_code(422);
    echo json_encode(['success' => false, 'message' => 'Name, phone and address are required.']);
    exit;
}

if (!in_array($paymentMethod, ['cod', 'instapay', 'vodafone_cash'], true)) {
    http_response_code(422);
    echo json_encode(['success' => false, 'message' => 'Invalid payment method.']);
    exit;
}

if (!in_array($shippingMethod, ['standard', 'express'], true)) {
    http_response_code(422);
    echo json_encode(['success' => false, 'message' => 'Invalid shipping method.']);
    exit;
}

$itemsRaw = json_decode((string)($_POST['items'] ?? '[]'), true);
if (!is_array($itemsRaw) || count($itemsRaw) === 0) {
    http_response_code(422);
    echo json_encode(['success' => false, 'message' => 'Your cart is empty.']);
    exit;
}

$receipt = '';
if (in_array($paymentMethod, ['instapay', 'vodafone_cash'], true)) {
    if (!isset($_FILES['receipt']) || $_FILES['receipt']['error'] !== UPLOAD_ERR_OK) {
        http_response_code(422);
        echo json_encode(['success' => false, 'message' => 'The payment receipt is required.']);
        exit;
    }
    $ext = strtolower(pathinfo((string)basename($_FILES['receipt']['name']), PATHINFO_EXTENSION));
    if (!in_array($ext, ['jpg', 'jpeg', 'png', 'webp'], true)) {
        http_response_code(422);
        echo json_encode(['success' => false, 'message' => 'Receipt must be a JPG, PNG or WEBP image.']);
        exit;
    }
    if ($_FILES['receipt']['size'] > 10 * 1024 * 1024) {
        http_response_code(422);
        echo json_encode(['success' => false, 'message' => 'Receipt is too large (max 10MB).']);
        exit;
    }
    $receiptDir = __DIR__ . '/uploads/receipts';
    if (!is_dir($receiptDir) && !mkdir($receiptDir, 0775, true)) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Could not create receipts directory.']);
        exit;
    }
    $receipt = '/uploads/receipts/' . bin2hex(random_bytes(8)) . '.' . $ext;
    if (!move_uploaded_file($_FILES['receipt']['tmp_name'], __DIR__ . $receipt)) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Could not store the receipt.']);
        exit;
    }
}

$items = [];
foreach ($itemsRaw as $entry) {
    if (!is_array($entry)) continue;
    $nameItem  = trim((string)($entry['name'] ?? ''));
    $qty       = max(1, (int)($entry['qty'] ?? 0));
    $price     = max(0, (float)($entry['price'] ?? 0));
    $productId = isset($entry['productId']) && $entry['productId'] !== null
        ? (int)$entry['productId']
        : null;
    $size = trim((string)($entry['size'] ?? ''));
    if ($nameItem === '' || $qty === 0) continue;
    $items[] = ['productId' => $productId, 'name' => $nameItem, 'size' => $size, 'price' => $price, 'qty' => $qty];
}

if (count($items) === 0) {
    http_response_code(422);
    echo json_encode(['success' => false, 'message' => 'Your cart is empty.']);
    exit;
}

$pdo = db();
$pdo->beginTransaction();
try {
    $stmt = $pdo->prepare(
        'INSERT INTO orders (name, phone, email, address, city, notes, shipping_method, shipping_fee, subtotal, discount_amount, total, payment_method, receipt_image, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    );
    $stmt->execute([
        $name,
        $phone,
        $email,
        $address,
        $city,
        $notes,
        $shippingMethod,
        $shippingFee,
        $subtotal,
        $discountAmount,
        $total,
        $paymentMethod,
        $receipt,
        'pending',
    ]);
    $orderId = (int)$pdo->lastInsertId();

    $itemStmt = $pdo->prepare(
        'INSERT INTO order_items (order_id, product_id, name, size, price, qty) VALUES (?, ?, ?, ?, ?, ?)'
    );
    foreach ($items as $item) {
        $itemStmt->execute([
            $orderId,
            $item['productId'],
            $item['name'],
            $item['size'],
            $item['price'],
            $item['qty'],
        ]);
    }

    $pdo->commit();
} catch (Throwable $e) {
    $pdo->rollBack();
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Could not save the order.']);
    exit;
}

echo json_encode(['success' => true, 'orderId' => $orderId]);