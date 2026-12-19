# Tau Trek — походы по горам Алматы

Tau Trek — сайт клуба однодневных и двухдневных походов в горы вокруг Алматы. Посетитель выбирает тур по сложности и цене, ищет его по названию, добавляет в избранное и оставляет заявку через форму. Туры и заявки хранятся в базе PostgreSQL, сайт получает их от сервера на Node.js + Express. Для организаторов есть страница `admin.html`: там видны заявки, можно добавить новый тур или удалить старый.

## Команда и кто что делал

| Участник | Что делал |
|---|---|
| Сериккан Нуржан | Сервер: `server.js`, `db.js`, 5 routes, проверка данных на сервере |
| Ризабеков Алишер | База данных: `database/schema.sql`, `database/seed.sql`, `database/setup.js` |
| Турсынбек Амина | Загрузка туров с сервера: `public/js/tours.js` (fetch, «Загрузка…», ошибка, фильтр и поиск) |
| Манашева Азиза | Отправка формы на сервер: `public/js/contacts.js`, `public/contacts.html` |
| Сабыржан Саяра | Админка: `public/admin.html`, `public/js/admin.js`; README и презентация |

## Исправления (Fixes)

| Что было не так (feedback) | Что мы изменили | Файл(ы) |
|---|---|---|
| No mistakes in the Midterm feedback | — | — |

Сами, без замечаний, мы исправили ещё две вещи: добавили favicon (без него в Console была красная ошибка 404 на `/favicon.ico`) и убрали со страницы туров устаревший текст «Восемь маршрутов».

## Как запустить на новом компьютере

1. Установите [Node.js](https://nodejs.org) (версия 18 или новее) и [PostgreSQL](https://www.postgresql.org/download/). При установке PostgreSQL запомните пароль пользователя `postgres`.
2. Скачайте проект и откройте папку в терминале:
   ```bash
   git clone <ссылка на репозиторий>
   cd TauTrek
   ```
3. Установите зависимости (express, pg, dotenv):
   ```bash
   npm install
   ```
4. Создайте пустую базу `tautrek`. В pgAdmin: Databases → Create → Database → имя `tautrek`. Или в терминале:
   ```bash
   createdb -U postgres tautrek
   ```
   На Mac, если команда не найдена: `/Library/PostgreSQL/18/bin/createdb -U postgres tautrek`.
5. Скопируйте файл с настройками и впишите в `.env` свой пароль от PostgreSQL:
   ```bash
   cp .env.example .env
   ```
6. Создайте таблицы и заполните их турами:
   ```bash
   npm run db
   ```
   Команда выполняет `database/schema.sql` и `database/seed.sql`. Их можно выполнить и вручную: в Query Tool в pgAdmin или так: `psql -U postgres -d tautrek -f database/schema.sql`, потом то же самое для `seed.sql`.
7. Запустите сервер:
   ```bash
   npm start
   ```
8. Откройте сайт: http://localhost:3000. Админка: http://localhost:3000/admin.html (в меню сайта ссылки на неё нет).

## Сайт в интернете (Render)

Сайт: https://tautrek.onrender.com (админка: https://tautrek.onrender.com/admin.html)

1. На [render.com](https://render.com) войти через GitHub.
2. **New → Postgres**, тариф Free. После создания скопировать **External Database URL**.
3. На своём компьютере один раз создать таблицы в этой базе:
   ```bash
   DATABASE_URL="сюда External Database URL" npm run db
   ```
4. **New → Web Service** → выбрать этот репозиторий. Build Command: `npm install`, Start Command: `npm start`, тариф Free.
5. В **Environment** добавить переменную `DATABASE_URL` = **Internal Database URL** из шага 2 → Deploy.

Бесплатный сервер засыпает после 15 минут без посетителей, и первое открытие занимает около минуты.

## API

Все ответы приходят в JSON.

| Метод | Route | Что делает | Ответ |
|---|---|---|---|
| GET | `/api/tours` | Возвращает все туры для карточек | `200` + массив |
| POST | `/api/tours` | Добавляет тур (из админки) | `201` + тур / `400` + `{ "error": "..." }` |
| DELETE | `/api/tours/:id` | Удаляет тур по id (из админки) | `204` / `404` |
| POST | `/api/bookings` | Сохраняет заявку с формы «Контакты» | `201` + заявка / `400` + `{ "error": "..." }` |
| GET | `/api/bookings` | Возвращает все заявки, новые сверху (для админки) | `200` + массив |

Если база не отвечает, сервер пишет ошибку в терминал (`console.error`), а посетитель получает `500` и `{ "error": "Ошибка сервера, попробуйте позже" }`.

Пример запроса с ошибкой (пустое имя):

```bash
curl -X POST http://localhost:3000/api/bookings -H "Content-Type: application/json" -d '{"name":""}'
# 400 {"error":"Введите имя"}
```

## Таблицы базы данных

### `tours` — туры (карточки на сайте)

| Поле | Тип | Правила | Зачем |
|---|---|---|---|
| `id` | `SERIAL` | `PRIMARY KEY` | номер тура, база ставит сама |
| `name` | `VARCHAR(100)` | `NOT NULL` | название |
| `category` | `VARCHAR(10)` | `NOT NULL`, `CHECK` (`easy`, `medium`, `hard`) | сложность, по ней работает фильтр |
| `badge` | `VARCHAR(30)` | можно пусто | плашка на карточке («Хит сезона») |
| `price` | `INTEGER` | `NOT NULL`, `CHECK (price > 0)` | цена в тенге, целое число |
| `distance` | `INTEGER` | `NOT NULL`, `CHECK (distance > 0)` | длина маршрута, км |
| `duration` | `VARCHAR(30)` | `NOT NULL` | длительность текстом («6 часов», «2 дня») |
| `summary` | `TEXT` | `NOT NULL` | короткий текст на карточке |
| `details` | `TEXT` | можно пусто | длинный текст в окне «Подробнее» |
| `image` | `VARCHAR(200)` | `NOT NULL` | путь к фото |
| `alt` | `VARCHAR(200)` | `NOT NULL` | описание фото для `alt` |

### `bookings` — заявки посетителей

| Поле | Тип | Правила | Зачем |
|---|---|---|---|
| `id` | `SERIAL` | `PRIMARY KEY` | номер заявки |
| `name` | `VARCHAR(100)` | `NOT NULL`, `CHECK (length(name) >= 2)` | имя |
| `phone` | `VARCHAR(30)` | `NOT NULL` | телефон. Это текст, а не число: в нём бывают `+`, пробелы и ведущий ноль |
| `email` | `VARCHAR(100)` | можно пусто | e-mail, необязательный |
| `tour` | `VARCHAR(100)` | `NOT NULL` | название тура. Храним текстом, чтобы заявка осталась, даже если тур удалят |
| `hike_date` | `DATE` | `NOT NULL` | желаемая дата похода |
| `message` | `TEXT` | можно пусто | комментарий |
| `created_at` | `TIMESTAMP` | `NOT NULL DEFAULT NOW()` | когда пришла заявка |

## Безопасность

- Во всех запросах с данными посетителя стоят placeholders `$1, $2, ...`, а не склейка строк: так SQL-инъекция не сработает.
- Пароль от базы лежит только в `.env`. Этот файл есть в `.gitignore` и на GitHub не попадает. В репозитории лежит `.env.example` с ненастоящими значениями.
- Текст от посетителя выводится на страницу только через `textContent`, без `innerHTML`.

## Структура проекта

```
server.js            сервер и 5 routes
db.js                подключение к PostgreSQL (настройки из .env)
database/schema.sql  создание таблиц
database/seed.sql    10 начальных туров
database/setup.js    npm run db: выполняет schema.sql и seed.sql
public/              сайт (раздаётся через express.static)
docs/presentation.pdf слайды для защиты
```
