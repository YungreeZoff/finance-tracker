# Finance Tracker — трекер личных финансов с целями накоплений

Лабораторные работы №6 и №7.

## Приложение (GitHub Pages)

https://yungreezoff.github.io/finance-tracker/

## Документация API (Swagger UI)

https://yungreezoff.github.io/finance-tracker/swagger/

## Docker-образ сервера
ghcr.io/yungreezoff/finance-tracker:latest


Запуск:
docker run --rm -p 3000:3000 ghcr.io/yungreezoff/finance-tracker:latest
После запуска откройте приложение на GitHub Pages, введите адрес сервера:

http://localhost:3000 — если сервер запущен на той же машине;

http://<IP-вашей-VM>:3000 — если сервер запущен в виртуальной машине, а браузер открыт на хосте (например, http://192.168.0.109:3000).

Нажмите «Сохранить» — адрес сохранится в localStorage браузера.

Как работает приложение
Цель — сумма, которую нужно накопить (например, 50 000 на отпуск).

Доход — увеличивает накопленное.

Расход — уменьшает накопленное.

Накоплено = доходы − расходы.

Осталось до цели = цель − накоплено.

Прогресс — процент от цели; при достижении показывается «✅ Цель достигнута».

Структура
server/ — REST API на Express + SQLite (ЛР6)

frontend/ — веб-интерфейс на Vite (ЛР7)

docs/ — исходная Swagger UI (копируется в frontend/public/swagger)

.github/workflows/ — CI/CD:

server.yml — тесты на PR; на push в main — тесты, сборка и публикация Docker-образа в GHCR;

frontend.yml — две проверки на PR (test, lint); на push в main — сборка и публикация на GitHub Pages.

## Локальная разработка
Сервер

cd server
npm install
npm test
npm start
Фронтенд

cd frontend
npm install
npm run build
npm test
npm run lint
npm run dev
