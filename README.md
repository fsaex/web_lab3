# Лабораторная работа № 3. Dynamic Images

## Запуск
Node.js 22 или новее (LTS), npm. В папке проекта:
Сначала скопируйте `.env.example` в `.env.local` и укажите случайный SESSION_SECRET (не менее 32 символов).
```sh
node -p "require('node:crypto').randomBytes(32).toString('hex')"
```
Вставьте результат в SESSION_SECRET. Учебные аккаунты из примера: user / user123, admin / admin123.
При production cookie Secure требует HTTPS; для локальной защиты используйте npm run dev.

```sh
npm ci
npm run dev
```
Откройте http://localhost:3000. Для второго приложения укажите другой порт: `npm run dev -- --port 3001`.

## Архитектура
- `data/seed.json` — исходные параметры 12 изображений. DummyJSON Dynamic Images возвращает PNG по параметрам, но не готовый каталог. Собственный серверный репозиторий `lib/catalog.ts` читает/изменяет метаданные. После первой мутации файл `data/catalog.json` хранит актуальный каталог. После F5 данные сохраняются. Удаление файла при остановленном сервере (если оно нужно) сбрасывает каталог к исходному набору.
- `lib/api.ts` — server-only: selectPage определяет нужную порцию, generateImage получает PNG от DummyJSON с revalidate 300 с. Требуется доступ в Интернет с сервера. Параметры q, skip и limit передаются в GET /api/images. Поиск применяется до slice, total актуален, смещение ограничивается последней существующей страницей.
- `app/page.tsx` — серверная загрузка; `Gallery`, `ImageCard`, `ImageEditor`, `ImageForm` — клиентские компоненты; `ImageDetail` — серверный. Zustand хранит текущую выдачу, статус загрузки, ошибки и уведомления. Каталог не хранится в браузере.
- `app/actions.ts` — Server Functions, создание/изменение; сервер проверяет ввод, получает PNG, записывает метаданные, вызывает revalidatePath. Удаление меняет серверные данные, клиент перезапрашивает страницу.
- `loading.tsx` — скелетоны начальной загрузки, `error.tsx` — ошибка страницы, `not-found.tsx` — отсутствующая запись.
- Файловый репозиторий подходит для одного Node-процесса и небольшой учебной базы. Для нескольких экземпляров сервера потребуется отдельная транзакционная БД.

## Zod и права
- imageSchema для формы и Server Function; z.infer выводит тип; правило: цвет текста отличается от фона. querySchema валидирует GET-параметры, idSchema — ID, sessionSchema — claims JWT.
- Вход через useActionState/login с FormData; сервер проверяет пароль из env. jose подписывает JWT; httpOnly cookie, Secure в production, SameSite=lax, 8 ч. Секреты не в клиентском bundle. Выход очищает cookie. Учебный вариант без регистрации, БД пользователей и отзыва JWT.
- Гость просматривает; user создаёт/изменяет; admin также удаляет. Серверные страницы и saveImage вызывают requireUser. DELETE /api/images/[id] независимо проверяет сессию и admin: 401/403, формат 400, отсутствие записи 404, успех 200.

## Проверка
```sh
npm run build
npm test
npm run test:coverage
```
