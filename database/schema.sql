-- создаёт таблицы с нуля (старые удаляются вместе с данными)
DROP TABLE IF EXISTS bookings;
DROP TABLE IF EXISTS tours;

-- туры: из них строятся карточки на странице "Туры"
CREATE TABLE tours (
  id        SERIAL PRIMARY KEY,
  name      VARCHAR(100) NOT NULL,
  category  VARCHAR(10)  NOT NULL CHECK (category IN ('easy', 'medium', 'hard')),
  badge     VARCHAR(30),                              -- плашка на карточке, можно пусто
  price     INTEGER      NOT NULL CHECK (price > 0),  -- в тенге, за одного человека
  distance  INTEGER      NOT NULL CHECK (distance > 0), -- в км
  duration  VARCHAR(30)  NOT NULL,                    -- текстом: "6 часов", "2 дня"
  summary   TEXT         NOT NULL,                    -- короткий текст на карточке
  details   TEXT,                                     -- длинный текст в окне "Подробнее"
  image     VARCHAR(200) NOT NULL,                    -- путь к фото, например images/furmanov.jpg
  alt       VARCHAR(200) NOT NULL
);

-- заявки с формы на странице "Контакты"
CREATE TABLE bookings (
  id         SERIAL PRIMARY KEY,
  name       VARCHAR(100) NOT NULL CHECK (length(name) >= 2),
  phone      VARCHAR(30)  NOT NULL,
  email      VARCHAR(100),                  -- необязательное поле
  tour       VARCHAR(100) NOT NULL,         -- название тура текстом, чтобы заявка не пропала, если тур удалят
  hike_date  DATE         NOT NULL,
  message    TEXT,
  created_at TIMESTAMP    NOT NULL DEFAULT NOW()
);
