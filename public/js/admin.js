// админка: список заявок, добавление и удаление туров
// всё через API сервера, текст вставляем только через textContent

const bookingsStatus = document.querySelector("#bookings-status");
const bookingsTable = document.querySelector("#bookings-table");
const bookingsBody = document.querySelector("#bookings-body");

const toursStatus = document.querySelector("#tours-status");
const toursTable = document.querySelector("#tours-table");
const toursBody = document.querySelector("#tours-body");

const tourForm = document.querySelector("#tour-form");
const tourSuccess = document.querySelector("#tour-success");
const tourError = document.querySelector("#tour-error");

// маленький помощник: ячейка таблицы с текстом
function createCell(text) {
  const cell = document.createElement("td");
  cell.textContent = text;
  return cell;
}

// показывает сообщение вместо таблицы (загрузка, пусто, ошибка)
function showStatus(statusElement, table, text) {
  statusElement.textContent = text;
  statusElement.hidden = false;
  table.hidden = true;
}

// блок 1: заявки
async function loadBookings() {
  showStatus(bookingsStatus, bookingsTable, "Загрузка заявок…");
  try {
    const response = await fetch("/api/bookings");
    if (!response.ok) {
      throw new Error("Сервер ответил " + response.status);
    }
    const bookings = await response.json();

    if (bookings.length === 0) {
      showStatus(bookingsStatus, bookingsTable, "Заявок пока нет.");
      return;
    }

    bookingsBody.replaceChildren();
    bookings.forEach((booking) => {
      const row = document.createElement("tr");
      row.append(
        createCell(new Date(booking.created_at).toLocaleString("ru-RU")),
        createCell(booking.name),
        createCell(booking.phone),
        createCell(booking.email || "—"),
        createCell(booking.tour),
        createCell(booking.hike_date.split("-").reverse().join(".")), // 2027-01-10 -> 10.01.2027
        createCell(booking.message || "—")
      );
      bookingsBody.append(row);
    });
    bookingsStatus.hidden = true;
    bookingsTable.hidden = false;
  } catch (error) {
    console.error(error);
    showStatus(bookingsStatus, bookingsTable, "Не удалось загрузить заявки. Сервер запущен?");
  }
}

// блок 3: туры с кнопкой "Удалить"
async function loadTours() {
  showStatus(toursStatus, toursTable, "Загрузка туров…");
  try {
    const response = await fetch("/api/tours");
    if (!response.ok) {
      throw new Error("Сервер ответил " + response.status);
    }
    const tours = await response.json();

    if (tours.length === 0) {
      showStatus(toursStatus, toursTable, "Туров нет. Добавьте первый через форму выше.");
      return;
    }

    toursBody.replaceChildren();
    tours.forEach((tour) => {
      const deleteButton = document.createElement("button");
      deleteButton.className = "button button--small button--outline";
      deleteButton.type = "button";
      deleteButton.textContent = "Удалить";
      deleteButton.addEventListener("click", () => deleteTour(tour));

      const actionCell = document.createElement("td");
      actionCell.append(deleteButton);

      const row = document.createElement("tr");
      row.append(
        createCell(tour.id),
        createCell(tour.name),
        createCell(categoryNames[tour.category]),
        createCell(tour.price.toLocaleString("ru-RU") + " ₸"),
        actionCell
      );
      toursBody.append(row);
    });
    toursStatus.hidden = true;
    toursTable.hidden = false;
  } catch (error) {
    console.error(error);
    showStatus(toursStatus, toursTable, "Не удалось загрузить туры. Сервер запущен?");
  }
}

async function deleteTour(tour) {
  if (!confirm(`Удалить тур «${tour.name}»?`)) {
    return;
  }

  try {
    const response = await fetch(`/api/tours/${tour.id}`, { method: "DELETE" });
    // 404 значит тур уже удалён, просто обновим список
    if (!response.ok && response.status !== 404) {
      throw new Error("Сервер ответил " + response.status);
    }
    loadTours();
  } catch (error) {
    console.error(error);
    alert("Не удалось удалить тур. Сервер запущен?");
  }
}

// блок 2: добавление тура
tourForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  tourSuccess.hidden = true;
  tourError.hidden = true;

  // собираем все поля формы в объект { name: ..., price: ... }
  const newTour = Object.fromEntries(new FormData(tourForm));

  try {
    const response = await fetch("/api/tours", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newTour)
    });
    const data = await response.json();

    if (!response.ok) {
      tourError.textContent = data.error;
      tourError.hidden = false;
      return;
    }

    tourSuccess.textContent = `Тур «${data.name}» добавлен, он уже на странице «Туры».`;
    tourSuccess.hidden = false;
    tourForm.reset();
    loadTours();
  } catch (error) {
    console.error(error);
    tourError.textContent = "Не удалось добавить тур: сервер не отвечает.";
    tourError.hidden = false;
  }
});

loadBookings();
loadTours();
