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
        $stmt = $pdo->prepare(
            "SELECT
                m.id,
                m.sender_id,
                m.recipient_id,
                m.book_id,
                m.body,
                m.created_at,
                CASE WHEN m.sender_id = :uid_partner_1 THEN m.recipient_id ELSE m.sender_id END AS partner_id,
                partner.name AS partner_name,
                COALESCE(b.title, 'General Inquiry') AS book_title
             FROM messages m
             INNER JOIN users partner
                ON partner.id = CASE WHEN m.sender_id = :uid_partner_2 THEN m.recipient_id ELSE m.sender_id END
             LEFT JOIN books b ON b.id = m.book_id
             WHERE m.sender_id = :uid_where_1 OR m.recipient_id = :uid_where_2
             ORDER BY m.created_at ASC, m.id ASC"
        );
        $stmt->execute([
            ':uid_partner_1' => $userId,
            ':uid_partner_2' => $userId,
            ':uid_where_1'   => $userId,
            ':uid_where_2'   => $userId,
        ]);
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

        $threadsMap = [];
        foreach ($rows as $row) {
            $partnerId = (int) $row['partner_id'];
            $bookKey   = $row['book_id'] !== null ? (string) $row['book_id'] : 'none';
            $threadKey = $partnerId . ':' . $bookKey;

            if (!isset($threadsMap[$threadKey])) {
                $threadsMap[$threadKey] = [
                    'id'           => $threadKey,
                    'recipient_id' => $partnerId,
                    'user_id'      => $partnerId,
                    'book_id'      => $row['book_id'] !== null ? (int) $row['book_id'] : null,
                    'partner_name' => $row['partner_name'],
                    'book_title'   => $row['book_title'],
                    'messages'     => [],
                ];
            }

            $threadsMap[$threadKey]['messages'][] = [
                'id'         => (int) $row['id'],
                'sender'     => ((int) $row['sender_id'] === $userId) ? 'me' : 'them',
                'text'       => $row['body'],
                'created_at' => $row['created_at'],
            ];
        }

        $threads = array_values($threadsMap);

        echo json_encode([
            'ok' => true,
            'threads' => $threads,
        ]);
        exit;
    }

    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $input = json_decode(file_get_contents('php://input'), true) ?? [];

        $recipientId = (int) ($input['recipient_id'] ?? 0);
        $bookId      = isset($input['book_id']) && $input['book_id'] !== null && $input['book_id'] !== ''
            ? (int) $input['book_id']
            : null;
        $body        = trim((string) ($input['message'] ?? $input['body'] ?? ''));

        if ($recipientId <= 0 || $body === '') {
            http_response_code(400);
            echo json_encode(['ok' => false, 'error' => 'Recipient and message text are required.']);
            exit;
        }

        $insert = $pdo->prepare(
            'INSERT INTO messages (sender_id, recipient_id, book_id, body, is_read)
             VALUES (:sender_id, :recipient_id, :book_id, :body, 0)'
        );
        $insert->execute([
            ':sender_id'    => $userId,
            ':recipient_id' => $recipientId,
            ':book_id'      => $bookId,
            ':body'         => $body,
        ]);

        $newId = (int) $pdo->lastInsertId();

        echo json_encode([
            'ok' => true,
            'message' => [
                'id'      => $newId,
                'sender'  => 'me',
                'text'    => $body,
                'book_id' => $bookId,
            ],
        ]);
        exit;
    }

    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Method not allowed']);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => 'Database error']);
}