<?php
header('Content-Type: application/json');

try {
    // Use PowerShell Start-Process to fully detach the Node server from the PHP/Apache process tree
    $workingDir = __DIR__ . "\\backend";
    $cmd = "powershell -WindowStyle Hidden -Command \"Start-Process node -ArgumentList 'server.js' -WorkingDirectory '$workingDir' -WindowStyle Hidden -RedirectStandardOutput '$workingDir\\server.log' -RedirectStandardError '$workingDir\\server_err.log'\"";
    pclose(popen("start /B " . $cmd, "r"));
    
    echo json_encode(["success" => true, "message" => "Server started"]);
} catch (Exception $e) {
    echo json_encode(["success" => false, "error" => $e->getMessage()]);
}
?>
