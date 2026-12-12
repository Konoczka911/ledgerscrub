# Инструкция по локальному запуску, тестированию и дальнейшим шагам (LedgerScrub)

Этот документ предназначен для фаундера и описывает на русском языке:
1. Точные команды для запуска приложения и всех проверок локально.
2. Пошаговый 5-минутный сценарий ручной проверки Free- и Pro-режимов.
3. Точные места в коде, куда позже подключаются реальные платежи (Lemon Squeezy / Paddle / Stripe), контакты и домен.
4. Как бесплатно ($0) задеплоить готовый проект на Cloudflare Pages или Vercel.

---

## 1. Команды для запуска и проверок

Перед первым запуском (если зависимости ещё не установлены) выполните `npm install`, далее используйте команды из корня репозитория `/home/kono/Desktop/Everything`:

```bash
# Запуск dev-сервера (с горячей перезагрузкой)
npm run dev

# Проверка типов TypeScript (должно быть 0 ошибок)
npm run typecheck

# Проверка линтером ESLint (должно быть 0 ошибок)
npm run lint

# Модульные тесты Vitest (28 тестов движка, парсеров и entitlements)
npm run test

# Production-сборка (компилирует приложение + генерирует 14 SEO-страниц, robots.txt и sitemap.xml)
npm run build

# Локальный preview production-сборки
npm run preview -- --port 4173 --host 127.0.0.1

# Сквозные браузерные тесты Playwright (Desktop 1440x900 + Mobile 390x844)
npm run test:e2e
```

---

## 2. 5-минутный чеклист ручной проверки (Free и Demo Pro)

1. **Запустите preview или dev:**
   - Выполните `npm run build && npm run preview -- --port 4173 --host 127.0.0.1` и откройте `http://127.0.0.1:4173` в браузере.
2. **Проверьте Free-режим и мгновенную ценность на первом экране:**
   - Нажмите зелёную кнопку **Load Realistic Example** в верхней панели рабочего стола.
   - Убедитесь, что определился профиль `Detected: Stripe`, в KPI отображаются **Ready Rows = 30** и **Duplicates Caught = 2**, а под KPI появился жёлтый баннер о лимите Free-тарифа (`25` строк при экспорте).
   - Откройте вкладку **Warnings (1)** — там должна отобразиться строка с некорректной датой `2026-02-30` (приложение не упало, а аккуратно вывело предупреждение).
   - Нажмите **Download CSV** — скачается файл `ledgerscrub-stripe-quickbooks-3col-*.csv` ровно с **25 строками данных** и заголовком `Date,Description,Amount`.
3. **Проверьте Paywall и переключатель Demo Pro:**
   - Нажмите на заблокированный формат **Xero Bank** (`Pro`) или кнопку **Free · Unlock Pro** в шапке.
   - В открывшемся окне нажмите **Activate Demo Pro** (переключатель режима тестирования Pro) и закройте окно кнопкой **Done**.
   - Убедитесь, что в шапке появился зелёный статус **Demo Pro Active**, жёлтый баннер лимита 25 строк исчез, а все форматы разблокировались.
4. **Проверьте Pro-функции (Xero, Split Fees, Rules/Presets, Audit JSON):**
   - Выберите формат **Xero Bank**.
   - Включите опцию **Split Processor Fees** — число **Ready Rows** увеличится с `30` до `58` (к платежам добавятся парные отрицательные строки комиссий `Merchant Processing Fees`).
   - Нажмите **Download CSV** — скачается файл с точным заголовком Xero `*Date,*Amount,Payee,Description,Reference,Check Number` и всеми **58** строками.
   - Нажмите **Audit JSON** — скачается полный JSON-отчёт сверки.
   - Раскройте **Categorization Rules & Saved Presets**, добавьте своё правило или сохраните пресет и обновите страницу (`F5`) — убедитесь, что состояние и режим `Demo Pro` сохранились в `localStorage`.
5. **Проверьте Programmatic SEO-страницы и мобильную вёрстку:**
   - Перейдите на `/converters/wise-to-xero`, `/converters/european-csv-decimal-converter` (европейский CSV с `;`, `€` и запятой в числах) и `/converters/merge-bank-csv-statements` (слияние 2 файлов с удалением пересекающихся дублей). Нажмите **Load Realistic Example** на каждой странице.
   - Проверьте юридические страницы: `/privacy`, `/terms`, `/refund-policy`.
   - Откройте DevTools (`F12`) -> режим мобильного устройства `390x844` -> убедитесь, что нет горизонтального скролла и ошибок в Console/Network.

---

## 3. Куда подключать реальные платежи, контакты и домен (позже за 10 минут)

Весь платёжный слой изолирован и не мешает работе приложения:

1. **Ссылка на оплату и проверка лицензионного ключа:**
   - Файл: `src/lib/entitlements.ts`
   - Найдите комментарии `// ADAPTER HOOK: Lemon Squeezy / Paddle / Stripe`:
     - Функция `getCheckoutUrl(redirectUrl)` (строка ~106): вставьте URL вашего продукта из Lemon Squeezy / Paddle / Stripe Checkout (или переменную `import.meta.env.VITE_CHECKOUT_URL`).
     - Функция `verifyLicenseKey(licenseKey)` (строка ~120): подключите `fetch()` к вашему Cloudflare Worker / Vercel Function, который валидирует ключ через API Lemon Squeezy / Paddle и при успехе сохраняет `{ plan: 'pro', source: 'license', demoProEnabled: false }`.
2. **UI модального окна оплаты:**
   - Файл: `src/components/UpgradeModal.tsx` — обработчики `handleCheckout()` и `handleVerifyLicense()`. Перед публикацией можно убрать или оставить скрытой тестовую кнопку `Demo Pro` (например, показывать её только при `?demo=1` или `import.meta.env.DEV`).
3. **Юридические реквизиты и email:**
   - Файл: `src/pages/LegalPage.tsx` — замените плейсхолдеры `[YOUR_BRAND]` и `[CONTACT_EMAIL]` на название вашей компании/ИП и рабочий email поддержки.
4. **Домен для SEO (`canonical`, `sitemap.xml`, `robots.txt`):**
   - Файл: `src/data/seoManifest.json` — замените `"siteUrl": "https://ledgerscrub.app"` на ваш реальный домен и пересоберите проект (`npm run build`).

---

## 4. Бесплатный деплой ($0/мес) на Cloudflare Pages или Vercel

Поскольку проект полностью работает в браузере без серверной БД и API-ключей, он идеально ложится на бесплатный статический хостинг:

- **Cloudflare Pages (рекомендуется):**
  - Подключите GitHub-репозиторий (после того как сделаете `git push`).
  - Build command: `npm run build`
  - Build output directory: `dist`
  - Никаких переменных окружения не требуется.
- **Vercel:**
  - Выберите Framework Preset `Vite`, Build command `npm run build`, Output directory `dist`.

*(Примечание: текущие локальные коммиты находятся только на ветке `main` на вашем компьютере — команда `git push` не выполнялась.)*
