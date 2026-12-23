# Запуск лабораторной 3

Откройте терминал в этой папке. Скопируйте `.env.example` в `.env.local` и задайте в нём случайный `SESSION_SECRET` длиной от 32 символов. Его можно получить внутри Docker:

```sh
docker run --rm node:22-bookworm-slim node -p "require('node:crypto').randomBytes(32).toString('hex')"
```

```sh
docker build -t variant11-lab3 .
docker run --rm --name variant11-lab3 -p 127.0.0.1:3000:3000 --env-file .env.local variant11-lab3
```

Откройте http://localhost:3000. Остановка: Ctrl+C. Для лабораторных 2 и 3 нужен доступ к DummyJSON.

VS Code: установите расширение Dev Containers, откройте папку lab3 и выполните Dev Containers: Reopen in Container. Заполните `SESSION_SECRET` в `.env.local`, затем выполните `npm run dev` в терминале контейнера. Зависимости устанавливаются внутри Docker.

Проверка: `docker run --rm variant11-lab3 npm run build`.

Тесты: `docker run --rm variant11-lab3 npm run test:coverage`.
Учебные логины: user / user123, admin / admin123.

Обычный запуск и архитектура изложены в README.md. Метаданные сохраняются в data/catalog.json внутри процесса/контейнера. При docker run --rm файл исчезнет вместе с контейнером; для сохранения между контейнерами используйте именованный том для /app/data или локальный npm-запуск.
