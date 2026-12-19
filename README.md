# Автомобильный салон

Лабораторная работа № 9 по дисциплине «Базы данных». Автор — Докторов Димитрий Денисович, группа И-3-25.

Проект предназначен для учёта автомобилей, клиентов, менеджеров, договоров и платежей. Схема PostgreSQL из ЛР № 7 содержит шесть таблиц и загружается из `db/init.sql` при первом запуске с пустым томом. Данные хранятся в томе `autosalon_data`.

Репозиторий — [Doktorov07/avtosalon.bd](https://github.com/Doktorov07/avtosalon.bd).

## 1. Запуск PostgreSQL и Node.js в Docker

Откройте Docker Desktop. В PowerShell перейдите в каталог проекта, где находится `compose.yaml`. При первом запуске следующая команда создаёт локальный `.env` со случайным паролем. Если файл уже есть, команда его сохранит.

```powershell
if (-not (Test-Path .env)) {
  $dbPassword = [Guid]::NewGuid().ToString('N')
  @(
    'DB_NAME=autosalon'
    'DB_USER=autosalon'
    "DB_PASSWORD=$dbPassword"
    'DB_LOCAL_PORT=5433'
    'APP_LOCAL_PORT=6868'
  ) | Set-Content -Encoding ascii .env
}
docker compose up -d --build
docker compose ps
```

Файл `.env` содержит пароль и хранится только локально.

## 2. Проверка двух контейнеров и приложения

В выводе `docker compose ps` должны быть два сервиса: `db` (PostgreSQL) и `app` (Node.js).

- [Главная страница](http://localhost:6868/) возвращает название проекта.
- [Проверка базы](http://localhost:6868/health) проверяет все шесть моделей Sequelize. При успешном запуске ответ содержит `"models":6`.
- [Справочник моделей](http://localhost:6868/models) и [список продаж](http://localhost:6868/sales) возвращают JSON. Для новой базы оба списка пусты.

## 3. Проверка таблиц PostgreSQL

Команда выводит таблицы схемы автосалона:

```powershell
docker compose exec db psql -U autosalon -d autosalon -c "\dt"
```

Для подключения через pgAdmin используются хост `127.0.0.1`, порт `5433`, база и пользователь `autosalon`, пароль из локального `.env`. Внутри Docker сервер Node.js подключается к `db:5432`.

Команда `docker compose down` останавливает контейнеры с сохранением тома базы.
