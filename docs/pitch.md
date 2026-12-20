# Tau Trek: текст выступления (5 минут)

Текст для чтения — на английском, ремарки в [квадратных скобках] — что делать в этот момент.
Всего около 440 слов: в спокойном темпе это 3,5 минуты, остаётся время на клики в демо.

| Время | Кто | Часть | Слайд |
|---|---|---|---|
| 0:00–0:30 | Сериккан Нуржан | Идея и команда | 1 |
| 0:30–1:10 | Манашева Азиза | Демо: туры из базы | 2 → сайт |
| 1:10–2:00 | Турсынбек Амина | Демо: форма с ошибкой и без | сайт |
| 2:00–3:00 | Сабыржан Саяра | Демо: админка | сайт |
| 3:00–3:45 | Ризабеков Алишер | Две таблицы | 3 |
| 3:45–4:30 | Сериккан Нуржан | Пять routes | 4 |
| 4:30–5:00 | Ризабеков Алишер | Что было сложно и чему научились | 5 |

**До начала:** сайт открыт во второй вкладке (Туры), админка — в третьей. Если сайт на Render, откройте его за 2–3 минуты до своей очереди, чтобы сервер «проснулся».

---

## 1. Сериккан Нуржан — идея (30 с)

[Слайд 1]

Hello! We are team Tau Trek. Tau Trek is a website for a hiking club in the mountains around Almaty. Visitors choose a tour and send a booking. Organizers use an admin page to see bookings and manage tours.

Our team is Rizabekov Alisher, Tursynbek Amina, Manasheva Aziza, Sabyrzhan Sayara, and me, Serikkan Nurzhan. For the final, we added an Express server and a PostgreSQL database. Aziza will start the demo.

## 2. Манашева Азиза — туры (40 с)

[Слайд 2, потом переключиться на вкладку с сайтом, страница «Туры». Сайт на русском — он для местных туристов.]

This is the Tours page. Now the cards come from the database: the page calls the server with fetch.

[Обновить страницу — на секунду видно «Загрузка туров…»]

While loading, we show a "Loading" message, and if the server does not answer, an error message.

[Нажать «Сложные», потом «Все», ввести в поиск «озеро»]

Filter, search and sorting still work. Amina will show the form.

## 3. Турсынбек Амина — форма (50 с)

[Открыть «Контакты». Оставить имя пустым, телефон «123», нажать «Отправить заявку»]

First, I send the form with mistakes: no name and a wrong phone. The browser shows what is wrong. The server also checks the data and answers 400 with an error message.

[Заполнить правильно: имя, телефон +7 701 234 56 78, тур, дата в будущем, отправить]

Now I fill it in correctly. The data goes to the server with fetch, method POST, as JSON. The server saves it, and we see a success message. Sayara will show where it goes.

## 4. Сабыржан Саяра — админка (60 с)

[Открыть вкладку с admin.html и обновить её]

This is the admin page, it is not in the public menu. First, the list of bookings. Here is Amina's booking.

[Заполнить форму «Добавить тур»: название, сложность, цена, расстояние, длительность, короткое описание, фото → «Добавить тур»]

Second, a form to add a tour. I fill it in and click "Add".

[Перейти на вкладку «Туры» и обновить — новый тур в списке]

And here is the new tour on the Tours page.

[Вернуться в админку, нажать «Удалить» у нового тура, подтвердить]

Third, every tour has a Delete button. All data is in the database, so it stays after a server restart. Alisher will explain the database.

## 5. Ризабеков Алишер — таблицы (45 с)

[Слайд 3]

We have two tables. "Tours" stores the cards: id, name, category, price, distance, photo. Category has a CHECK rule: only easy, medium or hard, and the price must be greater than zero.

"Bookings" stores what visitors send. The phone is text, not a number, because it has a plus and spaces. The hike date is DATE, and created_at saves when the booking came.

The file schema.sql creates the tables, and seed.sql adds ten real tours.

## 6. Сериккан Нуржан — routes (45 с)

[Слайд 4]

Our server has five routes, all answer with JSON. GET and POST /api/tours return and add tours, DELETE removes one. POST /api/bookings saves the form, GET returns bookings for the admin page.

Every POST checks the data on the server. All queries use placeholders, $1 and $2, against SQL injection. The password is only in .env, which is not on GitHub. If the database fails, the visitor gets status 500.

## 7. Ризабеков Алишер — итоги (30 с)

[Слайд 5]

The hardest part was connecting the website, the server and the database, and handling errors, not only success.

We learned fetch with async and await, a REST API in Express, and safe SQL. Thank you! We are ready for your questions.
