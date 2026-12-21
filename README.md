# Finance Tracker — трекер личных финансов

Лабораторные работы №6 и №7.

## Структура

- `server/` — REST API на Express + SQLite (ЛР6)
- `docs/` — Swagger UI для документации API (GitHub Pages)
- `frontend/` — веб-интерфейс на Vite (ЛР7)

## Docker-образ сервера
ghcr.io/yungreezoff/finance-tracker:latest


Запуск:
docker run --rm -p 3000:3000 ghcr.io/yungreezoff/finance-tracker:latest
## Документация API (Swagger UI)
https://yungreezoff.github.io/finance-tracker/

## Локальная разработка
Сервер

cd server
npm install
npm test
npm start

Фронтенд

cd frontend
npm install
npm run dev
