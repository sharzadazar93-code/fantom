# Vercel Exit (VLESS + WebSocket)

Xray روی VPS می‌ماند؛ خروجی از ریجن Vercel (پیش‌فرض `dxb1` = دبی) می‌رود.

1. این پوشه را در یک ریپوی GitHub بگذارید و در Vercel با Add New → Project وارد کنید.
2. Settings → Environment Variables: `UUID` = یک UUID دلخواه (روی VPS: `cat /proc/sys/kernel/random/uuid`). بعد Deploy.
3. `https://YOUR-PROJECT.vercel.app` باید `ok` نشان دهد.
4. `xray-outbound.json` را با دامنه و UUID خودتان پر کنید و در Core Config پاسارگاد **اولین** outbound بگذارید.
5. تست: در کلاینت یک سایت چک آی‌پی باز کنید.

نکته‌ها: Mux را فعال نکنید. فقط TCP کار می‌کند. هر اتصال بعد از ۳۰۰ ثانیه (Hobby) بسته می‌شود.
اگر دیپلوی روی ریجن خطا داد، `regions` را در `vercel.json` به `fra1` یا `arn1` عوض کنید.
