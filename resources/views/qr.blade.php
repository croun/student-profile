<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{{ $institution->name }} — Student Profile App</title>
    <style>
        body {
            margin: 0;
            font-family: Inter, system-ui, -apple-system, sans-serif;
            background: #f8fafc;
            color: #0f172a;
            display: flex;
            min-height: 100vh;
            align-items: center;
            justify-content: center;
            padding: 24px;
        }
        .panel {
            width: 100%;
            max-width: 440px;
            background: #ffffff;
            border: 1px solid #e2e8f0;
            border-radius: 16px;
            padding: 32px;
            box-shadow: 0 12px 32px -16px rgba(15, 23, 42, 0.16);
        }
        .mark {
            width: 56px;
            height: 56px;
            border-radius: 14px;
            background: {{ $institution->primary_color }};
            color: #ffffff;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 700;
            font-size: 18px;
            margin-bottom: 20px;
            overflow: hidden;
        }
        .mark img { width: 100%; height: 100%; object-fit: cover; }
        h1 { margin: 0 0 8px; font-size: 22px; line-height: 1.25; }
        p { margin: 0 0 20px; font-size: 14px; line-height: 1.55; color: #475569; }
        .actions { display: flex; flex-direction: column; gap: 10px; }
        a.btn {
            display: block;
            text-align: center;
            padding: 12px 16px;
            border-radius: 10px;
            font-size: 14px;
            font-weight: 600;
            text-decoration: none;
        }
        a.primary { background: {{ $institution->primary_color }}; color: #ffffff; }
        a.secondary { background: #f1f5f9; color: #0f172a; border: 1px solid #e2e8f0; }
        .meta { margin-top: 20px; font-size: 12px; color: #64748b; }
    </style>
</head>
<body>
    <main class="panel">
        <div class="mark">
            @if ($institution->logo_url)
                <img src="{{ $institution->logo_url }}" alt="{{ $institution->name }} logo">
            @else
                {{ $institution->short_name ?: strtoupper(substr($institution->name, 0, 2)) }}
            @endif
        </div>
        <h1>{{ $institution->name }}</h1>
        <p>{{ $institution->tagline ?: 'Scan verified. Open the Student Profile mobile app or continue in your browser.' }}</p>

        <div class="actions">
            @if ($institution->deep_link_scheme)
                <a class="btn primary" id="open-app" href="{{ $institution->deep_link_scheme }}">Open in Mobile App</a>
            @endif
            @if ($institution->play_store_url)
                <a class="btn secondary" href="{{ $institution->play_store_url }}" target="_blank" rel="noopener noreferrer">Download on Google Play</a>
            @endif
            <a class="btn secondary" href="{{ url('/?domain=' . urlencode($institution->email_domain)) }}">Continue on Web Portal</a>
        </div>

        <p class="meta">Email domain: {{ '@' . $institution->email_domain }}</p>
    </main>

    @if ($institution->deep_link_scheme && $institution->play_store_url)
        <script>
            (function () {
                const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
                if (!isMobile) {
                    return;
                }
                const start = Date.now();
                window.location.href = @json($institution->deep_link_scheme);
                setTimeout(function () {
                    if (Date.now() - start < 2200) {
                        window.location.href = @json($institution->play_store_url);
                    }
                }, 1500);
            })();
        </script>
    @endif
</body>
</html>
