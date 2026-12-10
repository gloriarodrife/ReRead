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