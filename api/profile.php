<?php
declare(strict_types=1);

session_start();
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if (empty($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['ok' => false, 'error' => 'Unauthorized']);
    exit;
}

require_once __DIR__ . '/db.php';

$userId = (int) $_SESSION['user_id'];

try {
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        $select = $pdo->prepare(
            'SELECT id, name, university, email, bio, notify_book_requests
             FROM users
             WHERE id = :id'
        );
        $select->execute([':id' => $userId]);
        $user = $select->fetch(PDO::FETCH_ASSOC);

        if (!$user) {
            http_response_code(404);
            echo json_encode(['ok' => false, 'error' => 'User not found']);
            exit;
        }

        echo json_encode(['ok' => true, 'user' => $user]);
        exit;
    }

    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        http_response_code(405);
        echo json_encode(['ok' => false, 'error' => 'Method not allowed']);
        exit;
    }

    $input = json_decode(file_get_contents('php://input'), true) ?? [];

    $displayName = trim($input['display_name'] ?? $input['fullName'] ?? $input['name'] ?? '');
    $university  = trim($input['university'] ?? '');
    $campusEmail = trim($input['campus_email'] ?? $input['email'] ?? '');
    $bio         = trim($input['bio'] ?? '');
    $notify      = !empty($input['notify_book_requests']) ? 1 : 0;

    if ($displayName === '' || $campusEmail === '') {
        http_response_code(400);
        echo json_encode(['ok' => false, 'error' => 'Display Name and Campus Email are required.']);
        exit;
    }

    $sql = 'UPDATE users
            SET name = :name,
                university = :university,
                email = :email,
                bio = :bio,
                notify_book_requests = :notify,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = :id';

    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        ':name'       => $displayName,
        ':university' => $university,
        ':email'      => $campusEmail,
        ':bio'        => $bio,
        ':notify'     => $notify,
        ':id'         => $userId,
    ]);

    $select = $pdo->prepare(
        'SELECT id, name, university, email, bio, notify_book_requests
         FROM users
         WHERE id = :id'
    );
    $select->execute([':id' => $userId]);
    $user = $select->fetch(PDO::FETCH_ASSOC);

    echo json_encode(['ok' => true, 'user' => $user]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => 'Database error']);
}