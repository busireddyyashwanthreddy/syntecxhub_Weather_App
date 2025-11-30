const API_KEY = "7bdc2b5f08c2bc190021211d9c1c09a7"; // Replace with your OpenWeatherMap API key
const cityInput = document.getElementById("cityInput");
const errorMessage = document.getElementById("errorMessage");
const loadingMessage = document.getElementById("loadingMessage");
const weatherContent = document.getElementById("weatherContent");

const weatherIcons = {
  "01d": "☀️",
  "01n": "🌙",
  "02d": "🌤️",
  "02n": "☁️",
  "03d": "☁️",
  "03n": "☁️",
  "04d": "☁️",
  "04n": "☁️",
  "09d": "🌧️",
  "09n": "🌧️",
  "10d": "🌦️",
  "10n": "🌧️",
  "11d": "⛈️",
  "11n": "⛈️",
  "13d": "❄️",
  "13n": "❄️",
  "50d": "🌫️",
  "50n": "🌫️",
};

async function fetchWeatherData(city) {
  try {
    showLoading();
    hideError();

    const currentWeatherUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}`;
    const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${API_KEY}`;

    const [currentResponse, forecastResponse] = await Promise.all([
      fetch(currentWeatherUrl),
      fetch(forecastUrl),
    ]);

    if (!currentResponse.ok) {
      throw new Error("City not found");
    }

    const currentData = await currentResponse.json();
    const forecastData = await forecastResponse.json();

    displayWeatherData(currentData, forecastData);
    hideLoading();
  } catch (error) {
    hideLoading();
    showError(error.message);
  }
}

function displayWeatherData(current, forecast) {
  // Current weather
  document.getElementById("cityName").textContent = current.name;
  document.getElementById("temperature").textContent = `${Math.round(
    current.main.temp
  )}°`;
  document.getElementById("weatherDescription").textContent =
    current.weather[0].description;
  document.getElementById("mainWeatherIcon").textContent =
    weatherIcons[current.weather[0].icon] || "☀️";
  document.getElementById(
    "humidity"
  ).innerHTML = `${current.main.humidity}<span class="detail-unit">%</span>`;
  document.getElementById("windSpeed").innerHTML = `${(
    current.wind.speed * 3.6
  ).toFixed(1)}<span class="detail-unit"> km/h</span>`;
  document.getElementById(
    "pressure"
  ).innerHTML = `${current.main.pressure}<span class="detail-unit"> hPa</span>`;

  // Hourly forecast (next 6 hours from 3-hour intervals)
  const hourlyForecast = document.getElementById("hourlyForecast");
  hourlyForecast.innerHTML = "";

  for (let i = 0; i < 6 && i < forecast.list.length; i++) {
    const item = forecast.list[i];
    const time = new Date(item.dt * 1000);
    const hourlyItem = document.createElement("div");
    hourlyItem.className = "hourly-item";
    hourlyItem.innerHTML = `
                    <div class="hourly-time">${time.getHours()}:00</div>
                    <div class="hourly-icon">${
                      weatherIcons[item.weather[0].icon] || "☀️"
                    }</div>
                    <div class="hourly-temp">${Math.round(
                      item.main.temp
                    )}°</div>
                `;
    hourlyForecast.appendChild(hourlyItem);
  }

  // 5-day forecast
  const forecastSection = document.getElementById("forecastSection");
  forecastSection.innerHTML = "";

  const dailyData = {};
  forecast.list.forEach((item) => {
    const date = new Date(item.dt * 1000).toDateString();
    if (!dailyData[date]) {
      dailyData[date] = {
        temps: [],
        icon: item.weather[0].icon,
        date: new Date(item.dt * 1000),
      };
    }
    dailyData[date].temps.push(item.main.temp);
  });

  const days = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];
  let count = 0;

  for (const date in dailyData) {
    if (count >= 5) break;
    const data = dailyData[date];
    const maxTemp = Math.round(Math.max(...data.temps));
    const minTemp = Math.round(Math.min(...data.temps));
    const dayName = count === 0 ? "Today" : days[data.date.getDay()];

    const forecastCard = document.createElement("div");
    forecastCard.className = "forecast-card";
    forecastCard.innerHTML = `
                    <div class="forecast-day">${dayName}</div>
                    <div class="forecast-icon">${
                      weatherIcons[data.icon] || "☀️"
                    }</div>
                    <div class="forecast-temps">
                        <div class="forecast-high">${maxTemp}°</div>
                        <div class="forecast-low">${minTemp}°</div>
                    </div>
                `;
    forecastSection.appendChild(forecastCard);
    count++;
  }
}

function showLoading() {
  loadingMessage.style.display = "block";
  weatherContent.style.display = "none";
}

function hideLoading() {
  loadingMessage.style.display = "none";
  weatherContent.style.display = "block";
}

function showError(message) {
  errorMessage.innerHTML = `<div class="error">Error: ${message}. Please check the city name or try again.</div>`;
}

function hideError() {
  errorMessage.innerHTML = "";
}

cityInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter" && cityInput.value.trim()) {
    fetchWeatherData(cityInput.value.trim());
  }
});

// Load default city on page load
window.addEventListener("load", () => {
  fetchWeatherData("tirupati");
});
