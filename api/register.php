<?php
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  http_response_code(405);
  echo json_encode(['error' => 'Method not allowed']);
  exit;
}

require_once __DIR__ . '/db.php';

$input = json_decode(file_get_contents('php://input'), true);
$name = trim($input['name'] ?? '');
$email = strtolower(trim($input['email'] ?? ''));
$password = $input['password'] ?? '';

if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 8) {
  http_response_code(400);
  echo json_encode(['error' => 'Valid name, email, and password (at least 8 characters) are required.']);
  exit;
}

$check = $pdo->prepare('SELECT id FROM users WHERE email = :email LIMIT 1');
$check->execute(['email' => $email]);
if ($check->fetch()) {
  http_response_code(409);
  echo json_encode(['error' => 'Email is already registered.']);
  exit;
}

$passwordHash = password_hash($password, PASSWORD_DEFAULT);

$stmt = $pdo->prepare(
  'INSERT INTO users (name, email, password_hash) VALUES (:name, :email, :password_hash)'
);
$stmt->execute([
  'name' => $name,
  'email' => $email,
  'password_hash' => $passwordHash,
]);

http_response_code(201);
echo json_encode([
  'ok' => true,
  'user' => [
    'id' => (int) $pdo->lastInsertId(),
    'name' => $name,
    'email' => $email,
  ],
]);