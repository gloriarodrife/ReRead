<?php
declare(strict_types=1);

ini_set('display_errors', '0');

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

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Method not allowed']);
    exit;
}

if (empty($_FILES['cover'])) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'No image file received.']);
    exit;
}

$file = $_FILES['cover'];

if ($file['error'] !== UPLOAD_ERR_OK) {
    switch ($file['error']) {
        case UPLOAD_ERR_INI_SIZE:
        case UPLOAD_ERR_FORM_SIZE:
            $message = 'Image is too large.';
            break;
        case UPLOAD_ERR_NO_FILE:
            $message = 'Please choose an image file.';
            break;
        default:
            $message = 'Image upload failed.';
            break;
    }
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => $message]);
    exit;
}

$maxBytes = 5 * 1024 * 1024;
if ($file['size'] <= 0 || $file['size'] > $maxBytes) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Image must be under 5 MB.']);
    exit;
}

$allowedMimeToExt = [
    'image/jpeg' => 'jpg',
    'image/png'  => 'png',
    'image/webp' => 'webp',
    'image/gif'  => 'gif',
];

$mimeType = '';
if (function_exists('finfo_open')) {
    $finfo = finfo_open(FILEINFO_MIME_TYPE);
    if ($finfo !== false) {
        $mimeType = (string) finfo_file($finfo, $file['tmp_name']);
        finfo_close($finfo);
    }
}

if ($mimeType === '' && function_exists('getimagesize')) {
    $info = @getimagesize($file['tmp_name']);
    if ($info !== false && !empty($info['mime'])) {
        $mimeType = (string) $info['mime'];
    }
}

if (!isset($allowedMimeToExt[$mimeType])) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Only JPG, PNG, WEBP, or GIF images are allowed.']);
    exit;
}

$uploadDir = dirname(__DIR__) . '/images';
if (!is_dir($uploadDir) && !@mkdir($uploadDir, 0775, true)) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => 'Could not create images directory.']);
    exit;
}

if (!is_writable($uploadDir)) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => 'Images directory is not writable.']);
    exit;
}

$ext = $allowedMimeToExt[$mimeType];
$filename = 'cover_' . bin2hex(random_bytes(8)) . '.' . $ext;
$targetPath = $uploadDir . '/' . $filename;

if (!move_uploaded_file($file['tmp_name'], $targetPath)) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => 'Failed to save uploaded image.']);
    exit;
}

@chmod($targetPath, 0644);

$isHttps = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';
$scheme = $isHttps ? 'https' : 'http';
$host = $_SERVER['HTTP_HOST'] ?? 'localhost';
$scriptDir = str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '/api/upload_cover.php'));
$basePath = rtrim(str_replace('\\', '/', dirname($scriptDir)), '/');
$publicUrl = $scheme . '://' . $host . $basePath . '/images/' . $filename;

echo json_encode([
    'ok' => true,
    'url' => $publicUrl,
    'filename' => $filename,
]);
