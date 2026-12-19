// общий скрипт, подключен на всех страницах

// бургер меню (R1)
// на телефоне кнопка открывает и закрывает меню
// если нажали на ссылку, меню закрывается
const burger = document.querySelector(".burger");
const siteNav = document.querySelector(".nav");

function setMenuOpen(isOpen) {
  siteNav.classList.toggle("open", isOpen);
  burger.classList.toggle("open", isOpen);
  burger.setAttribute("aria-expanded", String(isOpen));
  burger.setAttribute("aria-label", isOpen ? "Закрыть меню" : "Открыть меню");
}

burger.addEventListener("click", () => {
  const isOpen = siteNav.classList.contains("open");
  setMenuOpen(!isOpen);
});

siteNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => setMenuOpen(false));
});

// темная тема (R2)
// вешаем класс dark на body и сохраняем выбор в localStorage
const themeToggle = document.querySelector(".theme-toggle");
const THEME_KEY = "tautrek-theme";

function applyTheme(theme) {
  const isDark = theme === "dark";
  document.body.classList.toggle("dark", isDark);
  themeToggle.textContent = isDark ? "☀" : "☾";
  themeToggle.setAttribute("aria-label", isDark ? "Включить светлую тему" : "Включить тёмную тему");
}

themeToggle.addEventListener("click", () => {
  const newTheme = document.body.classList.contains("dark") ? "light" : "dark";
  localStorage.setItem(THEME_KEY, newTheme);
  applyTheme(newTheme);
});

applyTheme(localStorage.getItem(THEME_KEY));

// счетчик избранного в шапке
// id туров лежат в localStorage массивом, например [1,5]
const FAVOURITES_KEY = "tautrek-favourites";
const favCounterNumber = document.querySelector(".fav-counter__num");

function getFavourites() {
  return JSON.parse(localStorage.getItem(FAVOURITES_KEY)) || [];
}

function updateFavouritesCounter() {
  favCounterNumber.textContent = getFavourites().length;
}

updateFavouritesCounter();

// названия сложности по-русски, нужны на странице туров и в админке
const categoryNames = {
  easy: "Лёгкий",
  medium: "Средний",
  hard: "Сложный"
};
