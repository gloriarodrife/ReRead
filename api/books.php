<?php
declare(strict_types=1);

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

try {
    $stmt = $pdo->query(
        'SELECT id, seller_id, title, subtitle, author, isbn_13, isbn_10, publisher,
                publication_year, edition, language, genre, format, pages,
                book_condition, location, price, stock, status, description, cover_image_url
         FROM books
         ORDER BY id ASC'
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