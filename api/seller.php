<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Method not allowed']);
    exit;
}

require __DIR__ . '/db.php';

$sellerId = filter_var($_GET['id'] ?? null, FILTER_VALIDATE_INT);
if ($sellerId === false || $sellerId <= 0) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Invalid seller ID']);
    exit;
}

try {
    $userStmt = $pdo->prepare(
        'SELECT id, name, university, bio, avatar_url
         FROM users
         WHERE id = :id
         LIMIT 1'
    );
    $userStmt->execute([':id' => $sellerId]);
    $seller = $userStmt->fetch(PDO::FETCH_ASSOC);

    if (!$seller) {
        http_response_code(404);
        echo json_encode(['ok' => false, 'error' => 'Seller not found']);
        exit;
    }

    $listingsStmt = $pdo->prepare(
        "SELECT b.id, b.seller_id, u.name AS seller_name, b.title, b.subtitle, b.author,
                b.isbn_13, b.isbn_10, b.publisher, b.publication_year, b.edition,
                b.language, b.genre, b.format, b.pages, b.book_condition, b.location,
                b.price, b.stock, b.status, b.description, b.cover_image_url
         FROM books b
         LEFT JOIN users u ON b.seller_id = u.id
         WHERE b.seller_id = :seller_id
           AND (b.status IS NULL OR LOWER(b.status) != 'sold')
           AND (b.stock IS NULL OR b.stock > 0)
         ORDER BY b.id DESC"
    );
    $listingsStmt->execute([':seller_id' => $sellerId]);
    $listings = $listingsStmt->fetchAll(PDO::FETCH_ASSOC);

    $salesStmt = $pdo->prepare(
        "SELECT b.id, b.seller_id, b.title, b.subtitle, b.author, b.isbn_13, b.isbn_10,
                b.publisher, b.publication_year, b.edition, b.language, b.genre,
                b.format, b.pages, b.book_condition, p.price_paid AS price,
                b.stock, b.status, b.description, b.cover_image_url,
                p.id AS purchase_id, p.status AS sale_status, p.purchased_at
         FROM purchases p
         INNER JOIN books b ON b.id = p.book_id
         WHERE p.seller_id = :seller_id
         ORDER BY p.purchased_at DESC"
    );
    $salesStmt->execute([':seller_id' => $sellerId]);
    $sales = $salesStmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'ok' => true,
        'seller' => $seller,
        'listings' => $listings,
        'sales' => $sales,
    ]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => 'Failed to load seller profile']);
}
