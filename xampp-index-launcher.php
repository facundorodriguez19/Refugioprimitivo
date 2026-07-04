<?php
$projectDir = 'C:\Users\Facundo\Desktop\oraculo-web-main';
$launcher = $projectDir . '\start-localhost-3000.bat';
$requestPath = $_SERVER['REQUEST_URI'] ?? '/';
$hostUrl = 'http://localhost:3000' . $requestPath;

function is_next_running(): bool {
    $connection = @fsockopen('127.0.0.1', 3000, $errno, $errstr, 0.25);
    if ($connection) {
        fclose($connection);
        return true;
    }
    return false;
}

if (!is_next_running()) {
    $command = 'cmd.exe /c start "oraculo-next" /min ' . escapeshellarg($launcher);
    pclose(popen($command, 'r'));
}

$deadline = microtime(true) + 18;
while (!is_next_running() && microtime(true) < $deadline) {
    usleep(500000);
}

if (is_next_running()) {
    header('Location: ' . $hostUrl, true, 302);
    exit;
}
?>
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Abriendo Oraculo</title>
  <style>
    html, body { height: 100%; margin: 0; }
    body { display: grid; place-items: center; background: #080b10; color: #f5f7fb; font-family: Arial, sans-serif; }
    main { width: min(460px, calc(100% - 32px)); text-align: center; }
    h1 { margin: 0 0 10px; font-size: 24px; }
    p { margin: 0 0 18px; color: #b8c0cc; line-height: 1.45; }
    a, button { color: #080b10; background: #66e3a0; border: 0; border-radius: 8px; padding: 10px 14px; font-weight: 800; text-decoration: none; cursor: pointer; }
    small { display: block; margin-top: 14px; color: #7f8a9a; }
  </style>
</head>
<body>
  <main>
    <h1>Abriendo Oraculo...</h1>
    <p id="status">Prendiendo la web. Si acabas de abrir XAMPP, puede tardar unos segundos.</p>
    <a id="enter" href="<?php echo htmlspecialchars($hostUrl, ENT_QUOTES); ?>">Entrar ahora</a>
    <small>Esta pantalla espera a que localhost:3000 responda antes de entrar.</small>
  </main>
  <script>
    const target = <?php echo json_encode($hostUrl); ?>;
    const statusNode = document.getElementById("status");
    let attempts = 0;

    async function waitForNext() {
      attempts += 1;
      try {
        await fetch(target, { mode: "no-cors", cache: "no-store" });
        window.location.href = target;
      } catch {
        statusNode.textContent = `Prendiendo la web... intento ${attempts}.`;
        window.setTimeout(waitForNext, 1500);
      }
    }

    window.setTimeout(waitForNext, 1200);
  </script>
</body>
</html>
