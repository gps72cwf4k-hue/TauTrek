// таймер до ближайшего похода (каждую субботу в 7:00)
// обновляется каждую секунду

const daysElement = document.querySelector("#cd-days");
const hoursElement = document.querySelector("#cd-hours");
const minutesElement = document.querySelector("#cd-minutes");
const secondsElement = document.querySelector("#cd-seconds");
const countdownDate = document.querySelector("#countdown-date");

const HIKE_DAY = 6; // суббота
const HIKE_HOUR = 7;

// находим следующую субботу 7:00
function getNextHikeDate() {
  const now = new Date();
  const hike = new Date(now);
  hike.setHours(HIKE_HOUR, 0, 0, 0);

  const daysUntilSaturday = (HIKE_DAY - now.getDay() + 7) % 7;
  hike.setDate(now.getDate() + daysUntilSaturday);

  // если сегодня суббота, но 7 уже прошло, берем следующую неделю
  if (hike <= now) {
    hike.setDate(hike.getDate() + 7);
  }
  return hike;
}

// добавляет ноль спереди, 5 -> 05
function twoDigits(number) {
  return String(number).padStart(2, "0");
}

let nextHike = getNextHikeDate();

function updateCountdown() {
  let msLeft = nextHike - new Date();
  if (msLeft <= 0) {
    nextHike = getNextHikeDate();
    msLeft = nextHike - new Date();
  }

  const totalSeconds = Math.floor(msLeft / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  daysElement.textContent = days;
  hoursElement.textContent = twoDigits(hours);
  minutesElement.textContent = twoDigits(minutes);
  secondsElement.textContent = twoDigits(seconds);
  countdownDate.textContent = "Выход: " + nextHike.toLocaleDateString("ru-RU", {
    weekday: "long",
    day: "numeric",
    month: "long"
  }) + ", 7:00";
}

updateCountdown();
setInterval(updateCountdown, 1000);
