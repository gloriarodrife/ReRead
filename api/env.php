<?php
// Load and validate required environment variables without external dependencies.
// Note: We are not using vlucas/phpdotenv to avoid introducing Composer for now.

$envFile = __DIR__ . '/.env';
if (is_readable($envFile)) {
  foreach (file($envFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $line) {
    $line = trim($line);
    if ($line === '' || str_starts_with($line, '#')) {
      continue;
    }

    [$name, $value] = array_pad(explode('=', $line, 2), 2, '');
    $name = trim($name);
    $value = trim($value);

    // Strip matching surrounding quotes while preserving spaces inside the value.
    if (
      strlen($value) >= 2 &&
      (($value[0] === '"' && $value[-1] === '"') || ($value[0] === "'" && $value[-1] === "'"))
    ) {
      $value = substr($value, 1, -1);
    }

    if ($name !== '' && getenv($name) === false) {
      putenv("$name=$value");
      $_ENV[$name] = $value;
    }
  }
}

$requiredVars = ['DB_HOST', 'DB_PORT', 'DB_NAME', 'DB_USER', 'DB_PASS'];
$missingVars = [];

foreach ($requiredVars as $var) {
  $value = $_ENV[$var] ?? getenv($var);
  // Allow an empty DB_PASS (e.g. local root without password), as long as the key is defined.
  if ($value === false || ($var !== 'DB_PASS' && $value === '')) {
    $missingVars[] = $var;
  } else {
    $_ENV[$var] = $value;
  }
}

if ($missingVars !== []) {
  $message = 'Missing required database env vars: ' . implode(', ', $missingVars);

  if (PHP_SAPI === 'cli') {
    fwrite(STDERR, $message . PHP_EOL);
    exit(1);
  }

  error_log($message);
  http_response_code(500);
  header('Content-Type: application/json; charset=utf-8');
  echo json_encode(['error' => 'Missing required database configuration']);
  exit;
}
