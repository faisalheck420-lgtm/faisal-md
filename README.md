# FAISAL MD — راهنمای اتصال رسمی واتساپ

این پروژه یک **پیش‌نمایش رابط کاربری** و پایهٔ امن برای **WhatsApp Cloud API** است. این نسخه حساب شخصی واتساپ را با کد جفت‌سازی وصل نمی‌کند و نباید برای دورزدن WhatsApp یا گرفتن کدهای ورود استفاده شود.

## حالت فعلی

- رابط کاربری روی Vercel آماده است.
- بک‌اند Express با بررسی امضای وب‌هوک آماده است.
- هیچ شماره، توکن یا رمز خصوصی در مخزن ذخیره نشده است.
- هنوز حساب Meta و شماره تجاری شما به پروژه وصل نشده است.

## قبل از شروع

به موارد زیر نیاز دارید:

1. حساب Meta Developer
2. حساب Meta Business
3. شماره تجاری اختصاصی واتساپ
4. یک سرویس Node.js مثل Render
5. دامنه عمومی بک‌اند

## راه‌اندازی Render

1. مخ��ن را در Render به‌عنوان **Web Service** وارد کن.
2. Environment را روی Node انتخاب کن.
3. Build command را روی `npm install` و Start command را روی `npm start` بگذار.
4. این متغیرها را در Render Dashboard اضافه کن:

```dotenv
PORT=3000
NODE_ENV=production
FRONTEND_ORIGIN=https://نام-سایت-واحد شما
WHATSAPP_VERIFY_TOKEN=یک-رمز-تصادفی-بلند
WHATSAPP_APP_SECRET=از-پنل-Meta
WHATSAPP_PHONE_NUMBER_ID=از-پنل-Meta
WHATSAPP_ACCESS_TOKEN=از-پنل-Meta
WHATSAPP_GRAPH_API_VERSION=v23.0
```

- هیچ‌کدام را در این مخزن یا فایل `index.html` قرار نده.
- توکن‌ها را فقط در Environment Variables Render ذخیره کن.
- `WHATSAPP_VERIFY_TOKEN` را خودت با یک رشته تصادفی انتخاب کن.

## تنظیم Meta

1. در Meta Developer یک App از نوع **Other** ایجاد کن.
2. محصول **WhatsApp** را به App اضافه کن.
3. شماره تجاری را در حساب Meta Business تأیید کن.
4. Callback URL را روی این آدرس تنظیم کن:

```text
https://دامنه-بک‌اند/ webhooks/whatsapp
```

نقطه یا فاصله در آدرس بالا نگذار؛ آدرس نهایی باید این باشد:

```text
https://دامنه-بک‌اند/webhooks/whatsapp
```

5. Verify Token را دقیقاً برابر مقدار `WHATSAPP_VERIFY_TOKEN` تنظیم کن.
6. App Secret را در `WHATSAPP_APP_SECRET` قرار بده.
7. گزینه‌های webhook موردنیاز را مطابق محصول رسمی Meta فعال کن.

## بررسی سلامت

بعد از دیپلوی این آدرس‌ها را بررسی کن:

- `/health` باید مقدار `ok: true` برگرداند.
- `/api/status` فقط وضعیت پیکربندی را نشان می‌دهد و هیچ توکن یا رمز را افشا نمی‌کند.
- صفحه اصلی نیز باید از بک‌اند قابل باز شدن باشد.

## امنیت

- این پروژه کلیدها را چاپ یا ذخیره نمی‌کند.
- درخواست‌های webhook امضای `X-Hub-Signature-256` را بررسی می‌کنند.
- پیام‌های دریافت‌شده در این نسخه چاپ یا ذخیره نمی‌شوند.
- هرگز `App Secret`, توکن دسترسی، کد تأیید واتساپ یا رمزهای حساب را در چت یا کد عمومی قرار نده.
