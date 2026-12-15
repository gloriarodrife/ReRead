<?php
session_start();

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  http_response_code(405);
  echo json_encode(['error' => 'Method not allowed']);
  exit;
}

require_once __DIR__ . '/db.php';

$input = json_decode(file_get_contents('php://input'), true);
$email = strtolower(trim($input['email'] ?? ''));
$password = $input['password'] ?? '';

if ($email === '' || $password === '') {
  http_response_code(400);
  echo json_encode(['error' => 'Email and password are required.']);
  exit;
}

$stmt = $pdo->prepare(
  'SELECT id, name, email, password_hash, role, is_active, avatar_url FROM users WHERE email = :email LIMIT 1'
);
$stmt->execute(['email' => $email]);
$user = $stmt->fetch();

if (!$user || !(int) $user['is_active'] || !password_verify($password, $user['password_hash'])) {
  http_response_code(401);
  echo json_encode(['error' => 'Invalid credentials.']);
  exit;
}

if (password_needs_rehash($user['password_hash'], PASSWORD_DEFAULT)) {
  $newHash = password_hash($password, PASSWORD_DEFAULT);
  $rehashStmt = $pdo->prepare('UPDATE users SET password_hash = :hash WHERE id = :id');
  $rehashStmt->execute([
    'hash' => $newHash,
    'id' => $user['id'],
  ]);
}

$loginStmt = $pdo->prepare('UPDATE users SET last_login_at = NOW() WHERE id = :id');
$loginStmt->execute(['id' => $user['id']]);

session_regenerate_id(true);
$_SESSION['user_id'] = (int) $user['id'];
$_SESSION['user_email'] = $user['email'];
$_SESSION['user_role'] = $user['role'];

echo json_encode([
  'ok' => true,
  'user' => [
    'id' => (int) $user['id'],
    'name' => $user['name'],
    'email' => $user['email'],
    'role' => $user['role'],
    'avatar_url' => $user['avatar_url'],
  ],
]);