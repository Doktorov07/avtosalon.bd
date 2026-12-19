# Автомобильный салон

Учебный проект по дисциплине «Базы данных». Автор — Докторов Димитрий Денисович, группа И-3-25, вариант № 11.

API ведёт учёт моделей и экземпляров автомобилей, клиентов, менеджеров, договоров и платежей. Проект объединяет лабораторные работы № 6–14.

- [Установка и запуск](#установка-и-запуск)
- [Использование API](#использование-api)
- [Архитектура и схема данных](#архитектура-и-схема-данных)
- [Документация и проверка](#документация-и-проверка)

## Установка и запуск

Нужны Git и запущенный Docker Desktop с Docker Compose.

```powershell
git clone https://github.com/Doktorov07/avtosalon.bd.git
cd avtosalon.bd
if (-not (Test-Path .env)) {
  $dbPassword = [Guid]::NewGuid().ToString('N')
  (Get-Content .env.example) -replace '^DB_PASSWORD=$', "DB_PASSWORD=$dbPassword" |
    Set-Content -Encoding ascii .env
}
docker compose up -d --build --wait
docker compose ps
```

API доступен на http://127.0.0.1:6868, PostgreSQL — на `127.0.0.1:5433`. База и пользователь по умолчанию — `autosalon`. Порты хоста задаются в `.env`. Пароль остаётся в локальном файле, который исключён из Git. Внутри Docker приложение обращается к `db:5432`.

При первом запуске с пустым томом образ PostgreSQL выполняет [db/init.sql](db/init.sql). Команда `docker compose down` останавливает сервисы, а данные сохраняются в томе.

## Использование API

```powershell
$baseUrl = 'http://127.0.0.1:6868'
Invoke-RestMethod "$baseUrl/health"
Invoke-RestMethod "$baseUrl/api/car-models"
$model = Invoke-RestMethod "$baseUrl/api/car-models" -Method Post `
  -ContentType 'application/json' `
  -Body (@{ brand='Lada'; model_name='Vesta'; generation='I' } | ConvertTo-Json)
Invoke-RestMethod "$baseUrl/api/car-models/$($model.model_id)/cars"
```

`GET /health` проверяет все шесть таблиц. Маршруты CRUD доступны для `car-models`, `cars`, `customers`, `managers`, `sales` и `payments` под префиксом `/api`. Удаление всей коллекции требует явного параметра `confirm=true`.

Примеры SQL-маршрутов:

| Маршрут | Результат |
| --- | --- |
| `GET /api/cars/{id}/model-name` | Название модели автомобиля |
| `GET /api/cars/{id}/model` | Полная запись модели |
| `GET /api/sales/{id}/payments` | Платежи по договору |
| `GET /api/sales/{id}/balance` | Цена договора, оплаченная сумма и остаток |

## Архитектура и схема данных

```mermaid
flowchart LR
  Client["HTTP-клиент или Swagger UI"] --> API["Node.js / Express"]
  API --> ORM["Sequelize"]
  ORM --> DB[("PostgreSQL")]
```

```mermaid
erDiagram
  CAR_MODEL ||--o{ CAR : "включает"
  CAR ||--o| SALE : "продаётся"
  CUSTOMER ||--o{ SALE : "оформляет"
  MANAGER ||--o{ SALE : "ведёт"
  SALE ||--o{ PAYMENT : "оплачивается"
```

## Документация и проверка

- [Swagger UI](http://127.0.0.1:6868/api-docs/) и [OpenAPI JSON](http://127.0.0.1:6868/api-docs/openapi.json).
- [Модели Sequelize](app/models), [маршруты API](app/routes), [схема PostgreSQL](db/init.sql).
- [Коллекция Postman](tests/autosalon.postman_collection.json) содержит 70 запросов. Запускайте её только на отдельной пустой тестовой базе. Укажите её адрес в `baseUrl` и установите `isolatedTestDatabase=true` в окружении теста.

Проверка таблиц через psql:

```powershell
docker compose exec db psql -U autosalon -d autosalon -c "\dt"
```

## Вклад и обратная связь

Замечания можно отправить в [Issues](https://github.com/Doktorov07/avtosalon.bd/issues). Укажите метод, адрес запроса, ожидаемый и фактический ответ.

## Лицензия

Отдельная лицензия для учебного проекта не указана.
