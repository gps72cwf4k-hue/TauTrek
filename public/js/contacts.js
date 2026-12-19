// страница контактов: проверка формы (R4), отправка на сервер и FAQ

// проверка формы (R4)
// сначала проверяем поля в браузере, потом отправляем на сервер POST /api/bookings

const form = document.querySelector("#booking-form");
const nameInput = document.querySelector("#name");
const phoneInput = document.querySelector("#phone");
const emailInput = document.querySelector("#email");
const tourSelect = document.querySelector("#tour");
const dateInput = document.querySelector("#date");
const messageInput = document.querySelector("#message");
const successMessage = document.querySelector("#form-success");
const errorMessage = document.querySelector("#form-error");
const submitButton = form.querySelector('button[type="submit"]');

// +7 или 8 и дальше 10 цифр, можно с пробелами, тире и скобками
const PHONE_PATTERN = /^(\+7|8)[\s\-()]*(\d[\s\-()]*){10}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// заполняем список туров с сервера
async function fillTourOptions() {
  try {
    const response = await fetch("/api/tours");
    if (!response.ok) {
      throw new Error("Сервер ответил " + response.status);
    }
    const tours = await response.json();

    tourSelect.replaceChildren();
    tours.forEach((tour) => {
      const option = document.createElement("option");
      option.value = tour.name;
      option.textContent = tour.name;
      tourSelect.append(option);
    });
  } catch (error) {
    console.error(error);
    tourSelect.replaceChildren(new Option("Не удалось загрузить туры", ""));
  }
}

// сегодняшняя дата в формате ГГГГ-ММ-ДД, как в input date
function getTodayString() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

function showError(input, message) {
  input.closest(".field").classList.add("field--invalid");
  document.querySelector(`#${input.id}-error`).textContent = message;
}

function clearError(input) {
  input.closest(".field").classList.remove("field--invalid");
  document.querySelector(`#${input.id}-error`).textContent = "";
}

// проверка всех полей, вернет true если все правильно
function validateForm() {
  let isValid = true;

  const name = nameInput.value.trim();
  if (name === "") {
    showError(nameInput, "Пожалуйста, введите имя.");
    isValid = false;
  } else if (name.length < 2) {
    showError(nameInput, "Имя должно быть не короче 2 букв.");
    isValid = false;
  } else {
    clearError(nameInput);
  }

  const phone = phoneInput.value.trim();
  if (phone === "") {
    showError(phoneInput, "Пожалуйста, введите телефон.");
    isValid = false;
  } else if (!PHONE_PATTERN.test(phone)) {
    showError(phoneInput, "Введите телефон вида +7 701 234 56 78.");
    isValid = false;
  } else {
    clearError(phoneInput);
  }

  // почта не обязательна, но если ввели то проверяем
  const email = emailInput.value.trim();
  if (email !== "" && !EMAIL_PATTERN.test(email)) {
    showError(emailInput, "Введите e-mail вида name@mail.kz.");
    isValid = false;
  } else {
    clearError(emailInput);
  }

  if (tourSelect.value === "") {
    showError(tourSelect, "Выберите тур. Если список пуст, сервер не отвечает.");
    isValid = false;
  } else {
    clearError(tourSelect);
  }

  // дата не может быть в прошлом
  const date = dateInput.value;
  if (date === "") {
    showError(dateInput, "Пожалуйста, выберите дату похода.");
    isValid = false;
  } else if (date < getTodayString()) {
    showError(dateInput, "Выберите дату начиная с сегодняшней.");
    isValid = false;
  } else {
    clearError(dateInput);
  }

  return isValid;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  successMessage.hidden = true;
  errorMessage.hidden = true;

  if (!validateForm()) {
    form.querySelector(".field--invalid input, .field--invalid select").focus();
    return;
  }

  const booking = {
    name: nameInput.value.trim(),
    phone: phoneInput.value.trim(),
    email: emailInput.value.trim(),
    tour: tourSelect.value,
    date: dateInput.value,
    message: messageInput.value.trim()
  };

  submitButton.disabled = true; // чтобы не отправили два раза подряд
  try {
    const response = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(booking)
    });
    const data = await response.json();

    // 400 или 500: показываем текст ошибки, который прислал сервер
    if (!response.ok) {
      errorMessage.textContent = data.error;
      errorMessage.hidden = false;
      return;
    }

    successMessage.textContent = `Спасибо, ${booking.name}! Заявка на тур «${booking.tour}» принята — гид позвонит в течение дня.`;
    successMessage.hidden = false;
    form.reset();
  } catch (error) {
    // сюда попадаем, если сервер вообще не ответил
    console.error(error);
    errorMessage.textContent = "Не удалось отправить заявку: сервер не отвечает. Попробуйте позже.";
    errorMessage.hidden = false;
  } finally {
    submitButton.disabled = false;
  }
});

fillTourOptions();
dateInput.min = getTodayString();

// FAQ аккордеон
// при клике открывается ответ, остальные закрываются
// если кликнуть по открытому, он закроется
const faqItems = document.querySelectorAll(".faq__item");

function setFaqItemOpen(item, isOpen) {
  item.classList.toggle("open", isOpen);
  item.querySelector(".faq__question").setAttribute("aria-expanded", String(isOpen));
}

faqItems.forEach((item) => {
  const question = item.querySelector(".faq__question");
  question.addEventListener("click", () => {
    const wasOpen = item.classList.contains("open");
    faqItems.forEach((other) => setFaqItemOpen(other, false));
    setFaqItemOpen(item, !wasOpen);
  });
});
