<?php
declare(strict_types=1);

session_start();
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

require __DIR__ . '/db.php';

try {
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        if (empty($_SESSION['user_id'])) {
            http_response_code(401);
            echo json_encode(['ok' => false, 'error' => 'Unauthorized']);
            exit;
        }

        $input = json_decode(file_get_contents('php://input'), true) ?? [];
        $userId = (int) $_SESSION['user_id'];


        if (isset($input['request_id'], $input['action'])) {
            $requestId = (int) $input['request_id'];
            $action = strtolower(trim((string) $input['action']));

            if ($requestId <= 0 || !in_array($action, ['complete', 'decline'], true)) {
                http_response_code(400);
                echo json_encode(['ok' => false, 'error' => 'Invalid request_id or action.']);
                exit;
            }

            $pdo->beginTransaction();
            try {
                $reqStmt = $pdo->prepare(
                    'SELECT r.id, r.book_id, r.buyer_id, r.seller_id, r.offered_price, r.status, b.price, b.stock
                     FROM book_requests r
                     INNER JOIN books b ON b.id = r.book_id
                     WHERE r.id = :request_id
                     FOR UPDATE'
                );
                $reqStmt->execute([':request_id' => $requestId]);
                $req = $reqStmt->fetch(PDO::FETCH_ASSOC);

                if (!$req) {
                    $pdo->rollBack();
                    http_response_code(404);
                    echo json_encode(['ok' => false, 'error' => 'Book request not found.']);
                    exit;
                }

                if ((int) $req['seller_id'] !== $userId) {
                    $pdo->rollBack();
                    http_response_code(403);
                    echo json_encode(['ok' => false, 'error' => 'Only the seller can resolve this request.']);
                    exit;
                }

                $currentStatus = strtolower((string) ($req['status'] ?? 'pending'));
                if (in_array($currentStatus, ['completed', 'accepted', 'rejected', 'cancelled'], true)) {
                    $pdo->rollBack();
                    http_response_code(409);
                    echo json_encode(['ok' => false, 'error' => 'This request is already closed.']);
                    exit;
                }

                if ($action === 'decline') {
                    $updReq = $pdo->prepare(
                        'UPDATE book_requests
                         SET status = :status, updated_at = NOW()
                         WHERE id = :id'
                    );
                    $updReq->execute([
                        ':status' => 'rejected',
                        ':id' => $requestId,
                    ]);

                    $pdo->commit();
                    echo json_encode([
                        'ok' => true,
                        'request_id' => $requestId,
                        'status' => 'rejected',
                    ]);
                    exit;
                }


                $updReq = $pdo->prepare(
                    'UPDATE book_requests
                     SET status = :status, updated_at = NOW()
                     WHERE id = :id'
                );
                $updReq->execute([
                    ':status' => 'accepted',
                    ':id' => $requestId,
                ]);

                $pricePaid = ($req['offered_price'] !== null && $req['offered_price'] !== '')
                    ? (float) $req['offered_price']
                    : (float) $req['price'];

                $insPurchase = $pdo->prepare(
                    'INSERT INTO purchases (
                        book_id, buyer_id, seller_id, request_id, price_paid, quantity, status, purchased_at
                     ) VALUES (
                        :book_id, :buyer_id, :seller_id, :request_id, :price_paid, :quantity, :status, NOW()
                     )'
                );
                $insPurchase->execute([
                    ':book_id'    => (int) $req['book_id'],
                    ':buyer_id'   => (int) $req['buyer_id'],
                    ':seller_id'  => (int) $req['seller_id'],
                    ':request_id' => $requestId,
                    ':price_paid' => $pricePaid,
                    ':quantity'   => 1,
                    ':status'     => 'completed',
                ]);

                $newStock = max(0, ((int) ($req['stock'] ?? 1)) - 1);

                $updBook = $pdo->prepare(
                    'UPDATE books
                     SET stock = :stock
                     WHERE id = :book_id'
                );
                $updBook->execute([
                    ':stock'   => $newStock,
                    ':book_id' => (int) $req['book_id'],
                ]);

                $pdo->commit();
                echo json_encode([
                    'ok' => true,
                    'request_id' => $requestId,
                    'status' => 'accepted',
                    'stock' => $newStock,
                ]);
                exit;
            } catch (Throwable $txErr) {
                if ($pdo->inTransaction()) {
                    $pdo->rollBack();
                }
                throw $txErr;
            }
        }

        $title           = trim((string) ($input['title'] ?? ''));
        $subtitle        = trim((string) ($input['subtitle'] ?? ''));
        $author          = trim((string) ($input['author'] ?? ''));
        $isbn13          = trim((string) ($input['isbn_13'] ?? ''));
        $isbn10          = trim((string) ($input['isbn_10'] ?? ''));
        $publisher       = trim((string) ($input['publisher'] ?? ''));
        $publicationYear = isset($input['publication_year']) && $input['publication_year'] !== '' ? (int) $input['publication_year'] : null;
        $edition         = trim((string) ($input['edition'] ?? ''));
        $language        = trim((string) ($input['language'] ?? 'English'));
        $genre           = trim((string) ($input['genre'] ?? ''));
        $format          = trim((string) ($input['format'] ?? 'Paperback'));
        $pages           = isset($input['pages']) && $input['pages'] !== '' ? (int) $input['pages'] : null;
        $condition       = trim((string) ($input['book_condition'] ?? $input['condition'] ?? 'Good'));
        $price           = isset($input['price']) && $input['price'] !== '' ? (float) $input['price'] : -1;
        $stock           = isset($input['stock']) && $input['stock'] !== '' ? max(1, (int) $input['stock']) : 1;
        $description     = trim((string) ($input['description'] ?? ''));
        $coverImageUrl   = trim((string) ($input['cover_image_url'] ?? ''));
        $location        = trim((string) ($input['location'] ?? ''));

        if ($title === '' || $author === '' || $price < 0) {
            http_response_code(400);
            echo json_encode(['ok' => false, 'error' => 'Title, author, and valid price are required.']);
            exit;
        }

        $stmt = $pdo->prepare(
            'INSERT INTO books (
                seller_id, title, subtitle, author, isbn_13, isbn_10,
                publisher, publication_year, edition, language, genre,
                format, pages, book_condition, price, stock, status,
                description, cover_image_url, location
             ) VALUES (
                :seller_id, :title, :subtitle, :author, :isbn_13, :isbn_10,
                :publisher, :publication_year, :edition, :language, :genre,
                :format, :pages, :book_condition, :price, :stock, :status,
                :description, :cover_image_url, :location
             )'
        );

        $stmt->execute([
            ':seller_id'        => $userId,
            ':title'            => $title,
            ':subtitle'         => $subtitle !== '' ? $subtitle : null,
            ':author'           => $author,
            ':isbn_13'          => $isbn13 !== '' ? $isbn13 : null,
            ':isbn_10'          => $isbn10 !== '' ? $isbn10 : null,
            ':publisher'        => $publisher !== '' ? $publisher : null,
            ':publication_year' => $publicationYear,
            ':edition'          => $edition !== '' ? $edition : null,
            ':language'         => $language !== '' ? $language : 'English',
            ':genre'            => $genre !== '' ? $genre : 'General',
            ':format'           => $format !== '' ? $format : 'Paperback',
            ':pages'            => $pages,
            ':book_condition'   => $condition !== '' ? $condition : 'Good',
            ':price'            => $price,
            ':stock'            => $stock,
            ':status'           => 'available',
            ':description'      => $description !== '' ? $description : null,
            ':cover_image_url'  => $coverImageUrl !== '' ? $coverImageUrl : null,
            ':location'         => $location !== '' ? $location : null,
        ]);

        $newId = (int) $pdo->lastInsertId();
        $select = $pdo->prepare(
            'SELECT b.*, u.name AS seller_name
             FROM books b
             LEFT JOIN users u ON b.seller_id = u.id
             WHERE b.id = :id
             LIMIT 1'
        );
        $select->execute([':id' => $newId]);
        $book = $select->fetch(PDO::FETCH_ASSOC);

        http_response_code(201);
        echo json_encode([
            'ok' => true,
            'book' => $book,
        ]);
        exit;
    }

    if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
        http_response_code(405);
        echo json_encode(['ok' => false, 'error' => 'Method not allowed']);
        exit;
    }

    $tag = $_GET['tag'] ?? '';

    if (isset($_GET['id'])) {
        $bookId = filter_var($_GET['id'], FILTER_VALIDATE_INT);
        if ($bookId === false || $bookId <= 0) {
            http_response_code(400);
            echo json_encode(['ok' => false, 'error' => 'Invalid book ID']);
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
            echo json_encode(['ok' => false, 'error' => 'Book not found']);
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
        $stmt->execute([':buyer_id' => (int) $_SESSION['user_id']]);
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
                    b.format, b.pages, b.book_condition, b.price, b.location,
                    b.stock, b.status, b.description, b.cover_image_url, b.created_at,
                    (SELECT p2.id FROM purchases p2 WHERE p2.book_id = b.id ORDER BY p2.id DESC LIMIT 1) AS purchase_id,
                    (SELECT p2.status FROM purchases p2 WHERE p2.book_id = b.id ORDER BY p2.id DESC LIMIT 1) AS sale_status,
                    (SELECT p2.purchased_at FROM purchases p2 WHERE p2.book_id = b.id ORDER BY p2.id DESC LIMIT 1) AS purchased_at,
                    (SELECT buyer.name FROM purchases p2 INNER JOIN users buyer ON buyer.id = p2.buyer_id WHERE p2.book_id = b.id ORDER BY p2.id DESC LIMIT 1) AS buyer_name,
                    'mysales' AS tag
             FROM books b
             WHERE b.seller_id = :seller_id
             ORDER BY b.id DESC"
        );
        $stmt->execute([':seller_id' => (int) $_SESSION['user_id']]);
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
    echo json_encode([
        'ok' => false,
        'error' => $e->getMessage(),
    ]);
}