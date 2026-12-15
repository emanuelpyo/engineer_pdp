<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>Engineering KPI &amp; Breakdown Dashboard — Primadaya Plastisindo Solo</title>
    <meta name="description" content="Dashboard KPI dan breakdown maintenance PT. Primadaya Plastisindo Tbk Plant Solo.">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;600;700&display=swap" rel="stylesheet">
    @php($assetVersion = static fn (string $path): string => substr(hash_file('xxh128', public_path($path)), 0, 12))
    <link rel="stylesheet" href="{{ asset('app/app.css') }}?v={{ $assetVersion('app/app.css') }}">
</head>
<body>
    <div id="root">
        <div class="loading-screen">
            <span class="spin"></span>
            <span>Memuat dashboard…</span>
        </div>
    </div>

    <script src="{{ asset('vendor/react.production.min.js') }}"></script>
    <script src="{{ asset('vendor/react-dom.production.min.js') }}"></script>
    <script src="{{ asset('vendor/chart.umd.min.js') }}"></script>
    <script src="{{ asset('app/app.js') }}?v={{ $assetVersion('app/app.js') }}"></script>
</body>
</html>
