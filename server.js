// сервер Tau Trek: отдаёт сайт из public/ и API для туров и заявок
const express = require("express");
const pool = require("./db");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json()); // чтобы читать JSON из req.body
app.use(express.static("public")); // сайт открывается на http://localhost:3000

const CATEGORIES = ["easy", "medium", "hard"];
// те же правила, что и в браузере (public/js/contacts.js)
const PHONE_PATTERN = /^(\+7|8)[\s\-()]*(\d[\s\-()]*){10}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// превращает что угодно в обрезанную строку, чтобы не падать на null и числах
function clean(value) {
  return String(value ?? "").trim();
}

// сегодняшняя дата в виде ГГГГ-ММ-ДД
function getTodayString() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

function isPositiveInteger(value) {
  return Number.isInteger(Number(value)) && Number(value) > 0;
}

// проверка нового тура, вернёт текст ошибки или null если всё хорошо
function validateTour(body = {}) {
  if (clean(body.name) === "") return "Введите название тура";
  if (clean(body.name).length > 100) return "Название слишком длинное (до 100 символов)";
  if (!CATEGORIES.includes(body.category)) return "Выберите сложность: easy, medium или hard";
  if (!isPositiveInteger(body.price)) return "Цена должна быть целым числом больше 0";
  if (!isPositiveInteger(body.distance)) return "Расстояние должно быть целым числом больше 0";
  if (clean(body.duration) === "") return "Укажите длительность";
  if (clean(body.summary) === "") return "Введите короткое описание";
  if (clean(body.image) === "") return "Выберите фото";
  return null;
}

// проверка заявки из формы, правила как в браузере
function validateBooking(body = {}) {
  const name = clean(body.name);
  const email = clean(body.email);
  const date = clean(body.date);

  if (name === "") return "Введите имя";
  if (name.length < 2) return "Имя должно быть не короче 2 букв";
  if (!PHONE_PATTERN.test(clean(body.phone))) return "Введите телефон вида +7 701 234 56 78";
  if (email !== "" && !EMAIL_PATTERN.test(email)) return "Введите e-mail вида name@mail.kz";
  if (clean(body.tour) === "") return "Выберите тур";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return "Выберите дату похода";
  if (date < getTodayString()) return "Дата не может быть в прошлом";
  return null;
}

// общий ответ при ошибке базы: подробности в терминал, посетителю коротко
function sendServerError(res, error) {
  console.error(error);
  res.status(500).json({ error: "Ошибка сервера, попробуйте позже" });
}

// GET /api/tours - все туры для карточек
app.get("/api/tours", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM tours ORDER BY id");
    res.status(200).json(result.rows);
  } catch (error) {
    sendServerError(res, error);
  }
});

// POST /api/tours - добавить тур (админка)
app.post("/api/tours", async (req, res) => {
  const error = validateTour(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  const { name, category, badge, price, distance, duration, summary, details, image, alt } = req.body;
  try {
    // $1, $2... вместо склейки строк - защита от SQL-инъекций
    const result = await pool.query(
      `INSERT INTO tours (name, category, badge, price, distance, duration, summary, details, image, alt)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [
        clean(name),
        category,
        clean(badge) || null,
        Number(price),
        Number(distance),
        clean(duration),
        clean(summary),
        clean(details) || null,
        clean(image),
        clean(alt) || clean(name) // если alt не ввели, подставляем название
      ]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    sendServerError(res, error);
  }
});

// DELETE /api/tours/:id - удалить тур (админка)
app.delete("/api/tours/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(404).json({ error: "Тур не найден" });
  }

  try {
    const result = await pool.query("DELETE FROM tours WHERE id = $1", [id]);
    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Тур не найден" });
    }
    res.status(204).end(); // 204 - успешно, но без тела ответа
  } catch (error) {
    sendServerError(res, error);
  }
});

// POST /api/bookings - сохранить заявку с формы
app.post("/api/bookings", async (req, res) => {
  const error = validateBooking(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  const { name, phone, email, tour, date, message } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO bookings (name, phone, email, tour, hike_date, message)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [clean(name), clean(phone), clean(email) || null, clean(tour), clean(date), clean(message) || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    sendServerError(res, error);
  }
});

// GET /api/bookings - все заявки, новые сверху (админка)
app.get("/api/bookings", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM bookings ORDER BY created_at DESC");
    res.status(200).json(result.rows);
  } catch (error) {
    sendServerError(res, error);
  }
});

// если прислали сломанный JSON, отвечаем тоже JSON, а не HTML-страницей
app.use((error, req, res, next) => {
  console.error(error.message);
  res.status(error.status || 500).json({ error: "Неправильный запрос" });
});

app.listen(PORT, () => {
  console.log(`Tau Trek работает: http://localhost:${PORT}`);
});
