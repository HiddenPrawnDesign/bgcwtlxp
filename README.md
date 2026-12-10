# BALL ARENA — Telegram Mini App (Full-Stack)

Полноценная онлайн PvP-игра для Telegram Mini App в стиле Ball vs Ball с 25 уникальными шарами, физикой столкновений, ботами, сундуками, экономикой и серверной проверкой наград.

## Структура проекта
- `frontend/index.html` — клиент Telegram Mini App (HTML5 Canvas физика, 25 шаров, 3D-шейдеры, Web Audio, HapticFeedback, Telegram WebApp SDK).
- `backend/` — Node.js + TypeScript + Express + Socket.IO сервер (матчмейкинг по рейтингу MMR, верификация Telegram `initData`, сундуки, защита от повторного начисления монет).
- `database/schema.sql` — PostgreSQL / Supabase схема таблиц (`players`, `unlocked_balls`, `matches`, `coin_transactions`).

## Инструкция по запуску и подключению

### 1. База данных (Supabase или PostgreSQL)
1. Создайте проект в [Supabase](https://supabase.com) или локальную БД PostgreSQL.
2. Откройте SQL Editor и выполните содержимое файла `database/schema.sql`.
3. Скопируйте строку подключения `DATABASE_URL`.

### 2. Создание Telegram Mini App
1. Откройте `@BotFather` в Telegram и создайте бота командой `/newbot` (сохраните `TELEGRAM_BOT_TOKEN`).
2. Зарегистрируйте Mini App командой `/newapp`, указав HTTPS-URL вашего задеплоенного фронтенда.

### 3. Запуск Backend
```bash
cd backend
cp .env.example .env
# Заполните TELEGRAM_BOT_TOKEN и DATABASE_URL
npm install
npm run build
npm start
```

### 4. Деплой Frontend
Разместите `frontend/index.html` на Vercel, Netlify, Cloudflare Pages или Nginx с HTTPS и подключите URL бэкенда для Socket.IO и REST API.
