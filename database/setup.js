// npm run db - создаёт таблицы и заполняет их начальными турами
// то же самое, что выполнить schema.sql и seed.sql в psql или pgAdmin
const fs = require("fs");
const path = require("path");
const pool = require("../db");

async function setup() {
  try {
    const schema = fs.readFileSync(path.join(__dirname, "schema.sql"), "utf8");
    const seed = fs.readFileSync(path.join(__dirname, "seed.sql"), "utf8");
    await pool.query(schema);
    await pool.query(seed);
    console.log("База готова: таблицы созданы, туры добавлены");
  } catch (error) {
    console.error("Не получилось подготовить базу:", error.message);
  } finally {
    await pool.end();
  }
}

setup();
