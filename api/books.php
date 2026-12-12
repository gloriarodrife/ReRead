<?php
declare(strict_types=1);

session_start();
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

require __DIR__ . '/db.php';

$tag = $_GET['tag'] ?? '';

try {
    if (isset($_GET['id'])) {
        $bookId = filter_var($_GET['id'], FILTER_VALIDATE_INT);
        if ($bookId === false || $bookId <= 0) {
            http_response_code(400);
            echo json_encode(['error' => 'Invalid book ID']);
            exit;
        }

        $stmt = $pdo->prepare(
            'SELECT b.id, b.seller_id, u.name AS seller_name, b.title, b.subtitle, b.author,
                    b.isbn_13, b.isbn_10, b.publisher, b.publication_year, b.edition,
                    b.language, b.genre, b.format, b.pages, b.book_condition, b.location,
                    b.price, b.stock, b.status, b.description, b.cover_image_url
             FROM books b
             LEFT JOIN users u ON b.seller_id = u.id
             WHERE b.id = :id
             LIMIT 1'
        );
        $stmt->execute([':id' => $bookId]);
        $book = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$book) {
            http_response_code(404);
            echo json_encode(['error' => 'Book not found']);
            exit;
        }

        echo json_encode([
            'ok' => true,
            'book' => $book,
        ]);
        exit;
    }

    if ($tag === 'mypurchases') {
        if (empty($_SESSION['user_id'])) {
            http_response_code(401);
            echo json_encode(['ok' => false, 'error' => 'Unauthorized']);
            exit;
        }

        $stmt = $pdo->prepare(
            "SELECT b.id, b.seller_id, b.title, b.subtitle, b.author, b.isbn_13, b.isbn_10,
                    b.publisher, b.publication_year, b.edition, b.language, b.genre,
                    b.format, b.pages, b.book_condition, p.price_paid AS price,
                    b.stock, b.status, b.description, b.cover_image_url,
                    p.id AS purchase_id, p.status AS purchase_status, p.purchased_at,
                    u.name AS seller_name, 'mypurchases' AS tag
             FROM purchases p
             INNER JOIN books b ON b.id = p.book_id
             INNER JOIN users u ON u.id = p.seller_id
             WHERE p.buyer_id = :buyer_id
             ORDER BY p.purchased_at DESC"
        );
        $stmt->execute([':buyer_id' => $_SESSION['user_id']]);
        $books = $stmt->fetchAll(PDO::FETCH_ASSOC);

        echo json_encode([
            'ok' => true,
            'books' => $books,
        ]);
        exit;
    }
    if ($tag === 'mysales') {
        if (empty($_SESSION['user_id'])) {
            http_response_code(401);
            echo json_encode(['ok' => false, 'error' => 'Unauthorized']);
            exit;
        }

        $stmt = $pdo->prepare(
            "SELECT b.id, b.seller_id, b.title, b.subtitle, b.author, b.isbn_13, b.isbn_10,
                    b.publisher, b.publication_year, b.edition, b.language, b.genre,
                    b.format, b.pages, b.book_condition, p.price_paid AS price,
                    b.stock, b.status, b.description, b.cover_image_url,
                    p.id AS purchase_id, p.status AS sale_status, p.purchased_at,
                    u.name AS buyer_name, 'mysales' AS tag
             FROM purchases p
             INNER JOIN books b ON b.id = p.book_id
             INNER JOIN users u ON u.id = p.buyer_id
             WHERE p.seller_id = :seller_id
             ORDER BY p.purchased_at DESC"
        );
        $stmt->execute([':seller_id' => $_SESSION['user_id']]);
        $books = $stmt->fetchAll(PDO::FETCH_ASSOC);

        echo json_encode([
            'ok' => true,
            'books' => $books,
        ]);
        exit;
    }

    if ($tag === 'bookrequests') {
        if (empty($_SESSION['user_id'])) {
            http_response_code(401);
            echo json_encode(['ok' => false, 'error' => 'Unauthorized']);
            exit;
        }

        $stmt = $pdo->prepare(
            "SELECT b.id, b.seller_id, b.title, b.subtitle, b.author, b.isbn_13, b.isbn_10,
                    b.publisher, b.publication_year, b.edition, b.language, b.genre,
                    b.format, b.pages, b.book_condition,
                    COALESCE(r.offered_price, b.price) AS price,
                    b.stock, b.status, b.description, b.cover_image_url,
                    r.id AS request_id,
                    r.status AS request_status,
                    r.message AS request_message,
                    r.created_at AS requested_at,
                    buyer.name AS buyer_name,
                    seller.name AS seller_name,
                    CASE
                        WHEN r.seller_id = :uid_role THEN 'incoming'
                        ELSE 'outgoing'
                    END AS request_direction,
                    'bookrequests' AS tag
             FROM book_requests r
             INNER JOIN books b ON b.id = r.book_id
             INNER JOIN users buyer ON buyer.id = r.buyer_id
             INNER JOIN users seller ON seller.id = r.seller_id
             WHERE r.buyer_id = :uid_buyer OR r.seller_id = :uid_seller
             ORDER BY r.created_at DESC"
        );
        $uid = (int) $_SESSION['user_id'];
        $stmt->execute([
            ':uid_role'   => $uid,
            ':uid_buyer'  => $uid,
            ':uid_seller' => $uid,
        ]);
        $books = $stmt->fetchAll(PDO::FETCH_ASSOC);

        echo json_encode([
            'ok' => true,
            'books' => $books,
        ]);
        exit;
    }

    

    $stmt = $pdo->query(
        'SELECT b.id, b.seller_id, u.name AS seller_name, b.title, b.subtitle, b.author,
                b.isbn_13, b.isbn_10, b.publisher, b.publication_year, b.edition,
                b.language, b.genre, b.format, b.pages, b.book_condition, b.location,
                b.price, b.stock, b.status, b.description, b.cover_image_url
         FROM books b
         LEFT JOIN users u ON b.seller_id = u.id
         ORDER BY b.id ASC'
    );
    $books = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'ok' => true,
        'books' => $books,
    ]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Failed to load books']);
}