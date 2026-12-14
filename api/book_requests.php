<?php
declare(strict_types=1);

session_start();
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST' && $_SERVER['REQUEST_METHOD'] !== 'PATCH') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Method not allowed']);
    exit;
}

if (empty($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['ok' => false, 'error' => 'Please log in to manage book requests.']);
    exit;
}

require_once __DIR__ . '/db.php';

$userId = (int) $_SESSION['user_id'];
$input = json_decode(file_get_contents('php://input'), true) ?? [];

// Handle Accept / Reject of an existing request
if (isset($input['request_id'], $input['action'])) {
    $requestId = filter_var($input['request_id'], FILTER_VALIDATE_INT);
    $action = strtolower(trim((string) $input['action']));

    if ($requestId === false || $requestId <= 0 || !in_array($action, ['accept', 'reject'], true)) {
        http_response_code(400);
        echo json_encode(['ok' => false, 'error' => 'Invalid request ID or action.']);
        exit;
    }

    try {
        $reqStmt = $pdo->prepare(
            'SELECT r.id, r.book_id, r.buyer_id, r.seller_id, r.offered_price, r.status, b.price AS book_price
             FROM book_requests r
             INNER JOIN books b ON b.id = r.book_id
             WHERE r.id = :id
             LIMIT 1'
        );
        $reqStmt->execute([':id' => $requestId]);
        $req = $reqStmt->fetch(PDO::FETCH_ASSOC);

        if (!$req) {
            http_response_code(404);
            echo json_encode(['ok' => false, 'error' => 'Book request not found.']);
            exit;
        }

        if ((int) $req['seller_id'] !== $userId) {
            http_response_code(403);
            echo json_encode(['ok' => false, 'error' => 'Only the seller can respond to this request.']);
            exit;
        }

        if (strtolower((string) $req['status']) !== 'pending') {
            http_response_code(400);
            echo json_encode(['ok' => false, 'error' => 'This request has already been processed.']);
            exit;
        }

        if ($action === 'reject') {
            $updateStmt = $pdo->prepare(
                "UPDATE book_requests SET status = 'rejected' WHERE id = :id"
            );
            $updateStmt->execute([':id' => $requestId]);

            echo json_encode(['ok' => true, 'status' => 'rejected']);
            exit;
        }

        // Accept: mark request accepted, record purchase, mark book sold, reject competing pending requests
        $pdo->beginTransaction();

        $acceptStmt = $pdo->prepare(
            "UPDATE book_requests SET status = 'accepted' WHERE id = :id"
        );
        $acceptStmt->execute([':id' => $requestId]);

        $pricePaid = $req['offered_price'] !== null ? $req['offered_price'] : $req['book_price'];

        $purchaseStmt = $pdo->prepare(
            "INSERT INTO purchases (book_id, buyer_id, seller_id, price_paid, status)
             VALUES (:book_id, :buyer_id, :seller_id, :price_paid, 'completed')"
        );
        $purchaseStmt->execute([
            ':book_id' => (int) $req['book_id'],
            ':buyer_id' => (int) $req['buyer_id'],
            ':seller_id' => $userId,
            ':price_paid' => $pricePaid,
        ]);

        $bookUpdateStmt = $pdo->prepare(
            "UPDATE books SET status = 'sold', stock = 0 WHERE id = :book_id"
        );
        $bookUpdateStmt->execute([':book_id' => (int) $req['book_id']]);

        $rejectOthersStmt = $pdo->prepare(
            "UPDATE book_requests
             SET status = 'rejected'
             WHERE book_id = :book_id AND id != :id AND status = 'pending'"
        );
        $rejectOthersStmt->execute([
            ':book_id' => (int) $req['book_id'],
            ':id' => $requestId,
        ]);

        $pdo->commit();

        echo json_encode(['ok' => true, 'status' => 'accepted']);
        exit;
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        http_response_code(500);
        echo json_encode(['ok' => false, 'error' => 'Failed to update book request.']);
        exit;
    }
}

// Handle creating a new book request
$buyerId = $userId;
$bookId = filter_var($input['book_id'] ?? null, FILTER_VALIDATE_INT);

if ($bookId === false || $bookId <= 0) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Invalid book ID.']);
    exit;
}

try {
    $bookStmt = $pdo->prepare(
        'SELECT id, seller_id, price, status, stock
         FROM books
         WHERE id = :id
         LIMIT 1'
    );
    $bookStmt->execute([':id' => $bookId]);
    $book = $bookStmt->fetch(PDO::FETCH_ASSOC);

    if (!$book) {
        http_response_code(404);
        echo json_encode(['ok' => false, 'error' => 'Book not found.']);
        exit;
    }

    $sellerId = (int) $book['seller_id'];
    if ($sellerId <= 0) {
        http_response_code(400);
        echo json_encode(['ok' => false, 'error' => 'This book does not have an assigned seller.']);
        exit;
    }

    if ($sellerId === $buyerId) {
        http_response_code(400);
        echo json_encode(['ok' => false, 'error' => 'You cannot request your own book.']);
        exit;
    }

    $isSold = (isset($book['status']) && strtolower((string) $book['status']) === 'sold')
        || ($book['stock'] !== null && (int) $book['stock'] <= 0);
    if ($isSold) {
        http_response_code(400);
        echo json_encode(['ok' => false, 'error' => 'This book is no longer available.']);
        exit;
    }

    $existingStmt = $pdo->prepare(
        "SELECT id
         FROM book_requests
         WHERE book_id = :book_id AND buyer_id = :buyer_id AND status = 'pending'
         LIMIT 1"
    );
    $existingStmt->execute([
        ':book_id' => $bookId,
        ':buyer_id' => $buyerId,
    ]);
    if ($existingStmt->fetch(PDO::FETCH_ASSOC)) {
        http_response_code(409);
        echo json_encode(['ok' => false, 'error' => 'You already have a pending request for this book.']);
        exit;
    }

    $insertStmt = $pdo->prepare(
        "INSERT INTO book_requests (book_id, buyer_id, seller_id, offered_price, status, message)
         VALUES (:book_id, :buyer_id, :seller_id, :offered_price, 'pending', '')"
    );
    $insertStmt->execute([
        ':book_id' => $bookId,
        ':buyer_id' => $buyerId,
        ':seller_id' => $sellerId,
        ':offered_price' => $book['price'],
    ]);

    http_response_code(201);
    echo json_encode([
        'ok' => true,
        'request_id' => (int) $pdo->lastInsertId(),
    ]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => 'Failed to submit book request.']);
}
