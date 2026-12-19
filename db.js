// подключение к PostgreSQL, настройки берутся из .env
require("dotenv").config({ quiet: true });
const { Pool, types } = require("pg");

// колонку DATE отдаём как есть, строкой "2027-01-10", без сдвига часового пояса
types.setTypeParser(types.builtins.DATE, (value) => value);

// на хостинге (Render) база задаётся одной строкой DATABASE_URL и требует SSL,
// на своём компьютере - отдельными настройками DB_HOST, DB_USER и т.д.
const pool = process.env.DATABASE_URL
  ? new Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } })
  : new Pool({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME
    });

// если база упала, пишем в терминал, а сервер продолжает работать
pool.on("error", (error) => {
  console.error("Ошибка подключения к базе:", error.message);
});

module.exports = pool;
