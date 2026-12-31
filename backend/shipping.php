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

function configRow(): ?array
{
    $stmt = db()->prepare('SELECT setting_value FROM site_settings WHERE setting_key = ? LIMIT 1');
    $stmt->execute(['shipping']);
    $row = $stmt->fetch();
    return $row ? json_decode($row['setting_value'], true) : null;
}

function defaultConfig(): array
{
    return [
        'provider'   => 'bosta',
        'apiKey'     => '',
        'baseUrl'    => 'https://app.bosta.co/api/v2',
        'pickupFrom' => '10:00',
        'pickupTo'   => '22:00',
        'senderName' => '',
        'senderPhone'=> '',
    ];
}

function bostaCall(string $method, string $path, array $cfg, ?array $payload = null): array
{
    $base = rtrim((string)($cfg['baseUrl'] ?? ''), '/');
    if ($base === '') $base = 'https://app.bosta.co/api/v2';
    $url = $base . $path;

    $headers = [
        'Content-Type: application/json',
        'Accept: application/json',
        'Authorization: ' . (string)($cfg['apiKey'] ?? ''),
    ];

    $ch = curl_init();
    curl_setopt_array($ch, [
        CURLOPT_URL            => $url,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT        => 20,
        CURLOPT_CUSTOMREQUEST  => $method,
        CURLOPT_HTTPHEADER     => $headers,
        CURLOPT_SSL_VERIFYPEER => true,
    ]);
    if ($payload !== null) {
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload, JSON_UNESCAPED_UNICODE));
    }
    $body = (string)curl_exec($ch);
    if ($body === false) {
        $error = curl_error($ch);
        curl_close($ch);
        return [0, '', $error];
    }
    $status = (int)curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
    curl_close($ch);
    return [$status, $body, ''];
}

function bostaError(int $status, array $json): string
{
    if ($status === 401) return 'Unauthorized: API key غير صحيح.';
    $msg = $json['message'] ?? $json['error'] ?? '';
    if (is_array($msg)) $msg = implode(' / ', array_map('strval', $msg));
    return $status === 0 ? 'تعذر الاتصال بخادم Bosta.' : 'خطأ من Bosta (' . $status . '): ' . $msg;
}

function requireConfig(): array
{
    $cfg = configRow() ?? defaultConfig();
    if (trim((string)($cfg['apiKey'] ?? '')) === '') {
        http_response_code(422);
        echo json_encode(['success' => false, 'message' => 'Shipping is not configured yet.']);
        exit;
    }
    return $cfg + defaultConfig();
}

function normalizeCityName(string $city): string
{
    $city = mb_strtolower(trim($city), 'UTF-8');
    return preg_replace('/[\s_\-]+/u', ' ', $city) ?? $city;
}

function bostaCityCode(string $city): string
{
    $map = [
        'cairo' => 'EG-01', 'القاهره' => 'EG-01', 'القاهرة' => 'EG-01',
        'giza' => 'EG-25', 'الجيزه' => 'EG-25', 'الجيزة' => 'EG-25',
        'alexandria' => 'EG-02', 'alexanderia' => 'EG-02', 'alex' => 'EG-02',
        'الاسكندريه' => 'EG-02', 'الإسكندرية' => 'EG-02', 'اسكندرية' => 'EG-02',
        'assuit' => 'EG-17', 'assiut' => 'EG-17', 'اسيوط' => 'EG-17', 'أسيوط' => 'EG-17',
        'aswan' => 'EG-21', 'اسوان' => 'EG-21', 'أسوان' => 'EG-21',
        'bani suif' => 'EG-16', 'beni suef' => 'EG-16', 'بني سويف' => 'EG-16',
        'behira' => 'EG-04', 'البحيره' => 'EG-04', 'البحيرة' => 'EG-04',
        'dakahlia' => 'EG-05', 'dakahlya' => 'EG-05', 'الدقهليه' => 'EG-05', 'الدقهلية' => 'EG-05',
        'damietta' => 'EG-14', 'damitta' => 'EG-14', 'domiatta' => 'EG-14', 'dumyat' => 'EG-14', 'دمياط' => 'EG-14',
        'el kalioubia' => 'EG-06', 'qalyubia' => 'EG-06', 'القليوبيه' => 'EG-06', 'القليوبية' => 'EG-06',
        'fayoum' => 'EG-15', 'fayum' => 'EG-15', 'الفيوم' => 'EG-15',
        'gharbia' => 'EG-07', 'الغربيه' => 'EG-07', 'الغربية' => 'EG-07',
        'ismailia' => 'EG-11', 'الاسماعيليه' => 'EG-11', 'الإسماعيلية' => 'EG-11',
        'kafr alsheikh' => 'EG-08', 'كفر الشيخ' => 'EG-08',
        'luxor' => 'EG-22', 'الاقصر' => 'EG-22', 'الأقصر' => 'EG-22',
        'matrouh' => 'EG-28', 'marsa matruh' => 'EG-28', 'مرسي مطروح' => 'EG-28',
        'menya' => 'EG-19', 'minya' => 'EG-19', 'المنيا' => 'EG-19',
        'monufia' => 'EG-09', 'menofia' => 'EG-09', 'المنوفيه' => 'EG-09', 'المنوفية' => 'EG-09',
        'new valley' => 'EG-24', 'الوادي الجديد' => 'EG-24', 'الوادي الجديده' => 'EG-24',
        'north coast' => 'EG-03', 'الساحل الشمالي' => 'EG-03',
        'north sinai' => 'EG-27', 'شمال سيناء' => 'EG-27',
        'port said' => 'EG-13', 'بور سعيد' => 'EG-13',
        'qena' => 'EG-20', 'قنا' => 'EG-20',
        'red sea' => 'EG-23', 'البحر الاحمر' => 'EG-23',
        'sharqia' => 'EG-10', 'الشرقيه' => 'EG-10', 'الشرقية' => 'EG-10',
        'sohag' => 'EG-18', 'سوهاج' => 'EG-18',
        'south sinai' => 'EG-26', 'جنوب سيناء' => 'EG-26',
        'suez' => 'EG-12', 'السويس' => 'EG-12',
    ];
    return $map[normalizeCityName($city)] ?? '';
}

function bostaCityId(string $cityCode, array $cfg): string
{
    [$status, $body] = bostaCall('GET', '/cities', $cfg);
    if ($status < 200 || $status >= 300) return '';
    $json = json_decode($body, true);
    if (!is_array($json)) return '';
    $list = $json['data']['list'] ?? $json['data'] ?? [];
    if (isset($list['code'])) $list = [$list];
    foreach ($list as $city) {
        if (!is_array($city)) continue;
        if ((string)($city['code'] ?? '') === strtoupper($cityCode)) {
            return (string)($city['_id'] ?? '');
        }
    }
    return '';
}

function bostaDistricts(string $cityId, array $cfg): array
{
    [$status, $body] = bostaCall('GET', '/cities/' . rawurlencode($cityId) . '/zones', $cfg);
    if ($status < 200 || $status >= 300) return [];
    $json = json_decode($body, true);
    if (!is_array($json)) return [];
    $list = $json['data'] ?? [];
    if (isset($list['_id'])) $list = [$list];
    return is_array($list) ? $list : [];
}

function bostaMatchDistrict(string $address, array $zones): array
{
    $addressLower = mb_strtolower(trim($address), 'UTF-8');
    $words = preg_split('/[^\p{L}\p{N}]+/u', $addressLower, -1, PREG_SPLIT_NO_EMPTY) ?: [];
    $words = array_values(array_filter($words, static fn(string $w): bool => mb_strlen($w) >= 4));
    $best = ['id' => '', 'name' => ''];
    $bestScore = 0;
    $bestLen = PHP_INT_MAX;
    foreach ($zones as $zone) {
        if (!is_array($zone)) continue;
        $name   = (string)($zone['name'] ?? '');
        $nameAr = (string)($zone['nameAr'] ?? '');
        $id     = (string)($zone['_id'] ?? '');
        if ($id === '') continue;
        $nameEn = mb_strtolower($name, 'UTF-8');
        $nameArLower = mb_strtolower($nameAr, 'UTF-8');
        $score = 0;
        if ($addressLower !== '') {
            if ($nameEn !== '' && mb_stripos(' ' . $addressLower . ' ', $nameEn) !== false) {
                $score = max($score, 5);
            }
            if ($nameArLower !== '' && mb_stripos(' ' . $addressLower . ' ', $nameArLower) !== false) {
                $score = max($score, 5);
            }
            if ($score < 5) {
                foreach ($words as $word) {
                    if ($nameEn !== '' && mb_strlen($nameEn) >= 5 && mb_stripos($nameEn, $word) !== false) {
                        $score = max($score, 3);
                        break;
                    }
                    if ($nameArLower !== '' && mb_strlen($nameArLower) >= 5 && mb_stripos($nameArLower, $word) !== false) {
                        $score = max($score, 3);
                        break;
                    }
                }
            }
        }
        $len = mb_strlen($name !== '' ? $name : $nameAr);
        if ($score > $bestScore || ($score === $bestScore && $score > 0 && $len < $bestLen)) {
            $bestScore = $score;
            $bestLen = $len;
            $best = [
                'id'   => $id,
                'name' => $name !== '' ? $name : $nameAr,
            ];
        }
    }
    return $best;
}

try {
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        if (!isAuthed()) {
            http_response_code(401);
            echo json_encode(['success' => false, 'message' => 'Unauthorized.']);
            exit;
        }
        echo json_encode(['success' => true, 'config' => (configRow() ?? defaultConfig()) + defaultConfig()]);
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
    if (!is_array($input)) $input = $_POST;
    $action = trim((string)($input['action'] ?? ''));

    if ($action === 'save_config') {
        $cfg = defaultConfig();
        foreach ($cfg as $key => $default) {
            $cfg[$key] = trim((string)($input[$key] ?? $default));
        }
        db()->prepare(
            'INSERT INTO site_settings (setting_key, setting_value) VALUES (?, ?)
             ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)'
        )->execute(['shipping', json_encode($cfg, JSON_UNESCAPED_UNICODE)]);
        echo json_encode(['success' => true]);
        exit;
    }

    if ($action === 'test') {
        $cfg = configRow() ?? defaultConfig();
        if (trim((string)($cfg['apiKey'] ?? '')) === '') {
            http_response_code(422);
            echo json_encode(['success' => false, 'message' => 'No API key saved yet.']);
            exit;
        }
        [$status, $body] = bostaCall('GET', '/cities', $cfg);
        if ($status === 401) {
            echo json_encode(['success' => false, 'message' => 'Unauthorized: API key غير صحيح.']);
            exit;
        }
        if ($status === 0) {
            echo json_encode(['success' => false, 'message' => 'تعذر الاتصال بخادم Bosta.' . ($body ? ' ' . $body : '')]);
            exit;
        }
        echo json_encode(['success' => true, 'message' => 'الاتصال بالـ API شغال.']);
        exit;
    }

    if ($action === 'create') {
        $orderId = (int)($input['orderId'] ?? 0);
        if ($orderId <= 0) {
            http_response_code(422);
            echo json_encode(['success' => false, 'message' => 'orderId is required.']);
            exit;
        }
        $stmt = db()->prepare('SELECT * FROM orders WHERE id = ? LIMIT 1');
        $stmt->execute([$orderId]);
        $order = $stmt->fetch();
        if (!$order) {
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'Order not found.']);
            exit;
        }
        if (trim((string)$order['carrier_ref']) !== '') {
            http_response_code(422);
            echo json_encode([
                'success' => false,
                'message' => 'Shipment already created for this order.',
                'tracking' => $order['tracking'],
            ]);
            exit;
        }
        $cfg = requireConfig();

        $itemStmt = db()->prepare('SELECT * FROM order_items WHERE order_id = ?');
        $itemStmt->execute([$orderId]);
        $items = $itemStmt->fetchAll();
        if (count($items) === 0) {
            http_response_code(422);
            echo json_encode(['success' => false, 'message' => 'Order has no items.']);
            exit;
        }

        $nameParts = preg_split('/\s+/', trim((string)$order['name']), 2);
        $firstName = $nameParts[0] ?? '';
        $lastName  = $nameParts[1] ?? '';

$city = trim((string)$order['city']);
        if ($city === '') $city = 'Cairo';

        $cityCode = bostaCityCode($city);
        if ($cityCode === '') {
            http_response_code(422);
            echo json_encode(['success' => false, 'message' => 'المحافظة "' . $city . '" غير مدعومة في Bosta، استخدم قائمة المحافظات المحدّثة في صفحة الشراء.']);
            exit;
        }

        $cityId = bostaCityId($cityCode, $cfg);
        if ($cityId === '') {
            http_response_code(422);
            echo json_encode(['success' => false, 'message' => 'تعذر التحقق من مدينة Bosta (' . $cityCode . ')، تأكد من حالة الاتصال وسلامة المفتاح.']);
            exit;
        }
        $district = bostaMatchDistrict((string)$order['address'], bostaDistricts($cityId, $cfg));
        if ($district['id'] === '' || $district['name'] === '') {
            http_response_code(422);
            echo json_encode(['success' => false, 'message' => 'لم نتمكن من مطابقة حي/منطقة العنوان مع مناطق Bosta في ' . $city . '، شغّل رسالة تاكيد أو صحّح العنوان.']);
            exit;
        }

        $totalQty   = 0;
        $descParts  = [];
        foreach ($items as $item) {
            $qty = (int)$item['qty'];
            $totalQty += $qty;
            $descParts[] = trim((string)$item['name']) . ($qty > 1 ? ' x' . $qty : '');
        }
        $description = implode(', ', $descParts);
        $description = mb_substr($description, 0, 200);

        $cod = in_array((string)$order['payment_method'], ['instapay', 'vodafone_cash'], true)
            ? 0
            : (float)$order['total'];

        $receiverEmail = trim((string)$order['email']);
        if ($receiverEmail === '') $receiverEmail = 'customer' . $orderId . '@noviq.solutions';

        $payload = [
            'type'             => 10,
            'cod'              => $cod,
            'businessReference'=> 'ORD-' . $orderId,
            'notes'            => (string)$order['notes'],
            'receiver'         => [
                'firstName' => $firstName,
                'lastName'  => $lastName,
                'phone'     => (string)$order['phone'],
                'email'     => $receiverEmail,
            ],
            'dropOffAddress'   => [
                'city'         => $cityCode,
                'cityId'       => $cityId,
                'zone'         => $district['name'],
                'districtName' => $district['name'],
                'firstLine'    => (string)$order['address'],
                'secondLine'   => '',
            ],
            'specs'            => [
                'packageDetails' => [
                    'itemsCount'  => $totalQty,
                    'description' => $description,
                ],
            ],
        ];

        [$status, $body, $err] = bostaCall('POST', '/deliveries?apiVersion=1', $cfg, $payload);
        $json = json_decode($body, true);
        if (!is_array($json)) $json = [];
        if ($err !== '' || $status < 200 || $status >= 300) {
            http_response_code(502);
            echo json_encode([
                'success' => false,
                'message' => $err !== '' ? $err : bostaError($status, $json),
            ]);
            exit;
        }

        $tracking   = (string)($json['data']['trackingNumber'] ?? $json['trackingNumber'] ?? '');
        $carrierRef = (string)($json['data']['_id'] ?? $json['_id'] ?? '');
        if ($tracking === '') {
            http_response_code(502);
            echo json_encode(['success' => false, 'message' => 'Bosta لم يرجع رقم تتبع.']);
            exit;
        }

        db()->prepare('UPDATE orders SET carrier = ?, tracking = ?, carrier_ref = ? WHERE id = ?')
            ->execute(['bosta', $tracking, $carrierRef, $orderId]);

        echo json_encode([
            'success'  => true,
            'tracking' => $tracking,
            'carrier'  => 'bosta',
        ]);
        exit;
    }

    if ($action === 'sync_cities') {
        $cfg = requireConfig();
        [$status, $body, $err] = bostaCall('GET', '/cities', $cfg);
        $json = json_decode($body, true);
        if (!is_array($json)) $json = [];
        if ($err !== '' || $status < 200 || $status >= 300) {
            http_response_code(502);
            echo json_encode([
                'success' => false,
                'message' => $err !== '' ? $err : bostaError($status, $json),
            ]);
            exit;
        }
        $list = $json['data']['list'] ?? $json['data'] ?? [];
        if (isset($list['code'])) $list = [$list];
        if (!is_array($list) || count($list) === 0) {
            http_response_code(502);
            echo json_encode(['success' => false, 'message' => 'Bosta لم يرجع قائمة المحافظات.']);
            exit;
        }

        $settings = null;
        $stmt = db()->prepare('SELECT setting_value FROM site_settings WHERE setting_key = ? LIMIT 1');
        $stmt->execute(['classic']);
        $row = $stmt->fetch();
        if ($row) {
            $decoded = json_decode((string)$row['setting_value'], true);
            if (is_array($decoded)) $settings = $decoded;
        }

        $existing = is_array($settings) && is_array($settings['checkout']['governorates'] ?? null)
            ? $settings['checkout']['governorates']
            : [];
        $feeByKey = [];
        foreach ($existing as $g) {
            if (!is_array($g)) continue;
            $name = (string)($g['name'] ?? '');
            if ($name === '') continue;
            $feeByKey[normalizeCityName($name)] = (float)($g['fee'] ?? 0);
        }

        $governorates = [];
        foreach ($list as $city) {
            if (!is_array($city)) continue;
            $name   = (string)($city['name'] ?? '');
            $nameAr = (string)($city['nameAr'] ?? '');
            if ($name === '') continue;
            $key  = normalizeCityName($name);
            $key2 = normalizeCityName($nameAr);
            $fee  = $feeByKey[$key] ?? $feeByKey[$key2] ?? 70.0;
            $governorates[] = [
                'name' => $name,
                'fee'  => $fee,
            ];
        }
        if (count($governorates) === 0) {
            http_response_code(502);
            echo json_encode(['success' => false, 'message' => 'لم نتمكن من بناء قائمة المحافظات.']);
            exit;
        }

        if (!is_array($settings)) $settings = [];
        if (!is_array($settings['checkout'] ?? null)) $settings['checkout'] = [];
        $settings['checkout']['governorates'] = $governorates;

        db()->prepare(
            'INSERT INTO site_settings (setting_key, setting_value) VALUES (?, ?)
             ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)'
        )->execute(['classic', json_encode($settings, JSON_UNESCAPED_UNICODE)]);

        echo json_encode([
            'success' => true,
            'total'   => count($list),
            'count'   => count($governorates),
            'message' => 'تم تحديث قائمة محافظات الشحن (' . count($governorates) . ' محافظة). راجع الرسوم من إعدادات الموقع.',
        ]);
        exit;
    }

    if ($action === 'track') {
        $orderId = (int)($input['orderId'] ?? 0);
        if ($orderId <= 0) {
            http_response_code(422);
            echo json_encode(['success' => false, 'message' => 'orderId is required.']);
            exit;
        }
        $stmt = db()->prepare('SELECT carrier, tracking, carrier_ref FROM orders WHERE id = ? LIMIT 1');
        $stmt->execute([$orderId]);
        $order = $stmt->fetch();
        if (!$order || trim((string)$order['carrier_ref']) === '') {
            http_response_code(422);
            echo json_encode(['success' => false, 'message' => 'No shipment created for this order.']);
            exit;
        }
        $cfg = requireConfig();
        $trackingNum = (string)$order['tracking'];
        $states = [];

        [$status, $body, $err] = bostaCall('POST', '/deliveries/search', $cfg, ['trackingNumbers' => $trackingNum]);
        $json = json_decode($body, true);
        if (!is_array($json)) $json = [];
        if ($err === '' && $status >= 200 && $status < 300) {
            $list = $json['data']['deliveries'] ?? $json['deliveries'] ?? [];
            $delivery = is_array($list) ? ($list[0] ?? null) : null;
            if (is_array($delivery)) {
                $state = $delivery['state'] ?? [];
                $current = (string)(is_array($state) ? ($state['value'] ?? '') : '');
                if ($current !== '') {
                    $states[] = [
                        'state'     => $current,
                        'timestamp' => (string)($state['deliveryTime'] ?? $delivery['updatedAt'] ?? $delivery['createdAt'] ?? ''),
                    ];
                }
            }
        }

        if ($states === []) {
            [$status, $body, $err] = bostaCall('GET', '/deliveries/' . rawurlencode($trackingNum) . '/tracking', $cfg);
            $json = json_decode($body, true);
            if (!is_array($json)) $json = [];
            if ($err !== '' || $status < 200 || $status >= 300) {
                http_response_code(502);
                echo json_encode([
                    'success' => false,
                    'message' => $err !== '' ? $err : bostaError($status, $json),
                ]);
                exit;
            }
            $raw = $json['data']['states'] ?? $json['data'] ?? $json['states'] ?? [];
            if (is_array($raw)) {
                if (isset($raw['state'])) $raw = [$raw];
                foreach ($raw as $state) {
                    if (!is_array($state)) continue;
                    $states[] = [
                        'state'     => (string)($state['state'] ?? $state['value'] ?? ''),
                        'timestamp' => (string)($state['timeStamp'] ?? $state['timestamp'] ?? $state['time'] ?? ''),
                    ];
                }
            }
        }

        echo json_encode(['success' => true, 'tracking' => $order['tracking'], 'states' => $states]);
        exit;
    }

    http_response_code(422);
    echo json_encode(['success' => false, 'message' => 'Unknown action.']);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Server error, please try again later.']);
}