<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

$logFile = __DIR__ . '/backend/server.log';

if (!file_exists($logFile)) {
    echo json_encode(['error' => 'Log file not found.', 'logs' => []]);
    exit;
}

$lines = file($logFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
if ($lines === false) {
    echo json_encode(['error' => 'Could not read log file.', 'logs' => []]);
    exit;
}

// Get last 50 lines
$lastLines = array_slice($lines, -50);
echo json_encode(['logs' => array_map('trim', $lastLines)]);
?>
