// =========================
// DOM ELEMENTS
// =========================

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");
const themeBtn = document.getElementById("themeBtn");

const loading = document.getElementById("loading");
const errorMessage = document.getElementById("errorMessage");
const weatherDashboard = document.getElementById("weatherDashboard");

const cityName = document.getElementById("cityName");
const date = document.getElementById("date");
const temperature = document.getElementById("temperature");
const weatherCondition = document.getElementById("weatherCondition");
const weatherIcon = document.getElementById("weatherIcon");

const feelsLike = document.getElementById("feelsLike");
const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("windSpeed");
const rainChance = document.getElementById("rainChance");

const sunrise = document.getElementById("sunrise");
const sunset = document.getElementById("sunset");

const recentSearches = document.getElementById("recentSearches");


// =========================
// API URLs
// =========================

const GEOCODING_API =
    "https://geocoding-api.open-meteo.com/v1/search";

const WEATHER_API =
    "https://api.open-meteo.com/v1/forecast";


// =========================
// WEATHER CODE FUNCTION
// =========================

function getWeatherInfo(weatherCode) {

    const weatherData = {

        0: {
            condition: "Clear Sky",
            icon: "☀️"
        },

        1: {
            condition: "Mainly Clear",
            icon: "🌤️"
        },

        2: {
            condition: "Partly Cloudy",
            icon: "⛅"
        },

        3: {
            condition: "Overcast",
            icon: "☁️"
        },

        45: {
            condition: "Foggy",
            icon: "🌫️"
        },

        48: {
            condition: "Foggy",
            icon: "🌫️"
        },

        51: {
            condition: "Light Drizzle",
            icon: "🌦️"
        },

        61: {
            condition: "Light Rain",
            icon: "🌧️"
        },

        63: {
            condition: "Moderate Rain",
            icon: "🌧️"
        },

        65: {
            condition: "Heavy Rain",
            icon: "🌧️"
        },

        71: {
            condition: "Light Snow",
            icon: "🌨️"
        },

        80: {
            condition: "Rain Showers",
            icon: "🌦️"
        },

        95: {
            condition: "Thunderstorm",
            icon: "⛈️"
        }

    };

    return weatherData[weatherCode] || {
        condition: "Unknown",
        icon: "🌍"
    };
}


// =========================
// FORMAT TIME
// =========================

function formatTime(time) {

    const dateObject = new Date(time);

    return dateObject.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
    });
}


// =========================
// FORMAT DATE
// =========================

function formatDate(dateValue) {

    const dateObject = new Date(dateValue);

    return dateObject.toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric"
    });
}


// =========================
// SHOW LOADING
// =========================

function showLoading() {

    loading.style.display = "block";
    errorMessage.style.display = "none";
    weatherDashboard.style.display = "none";
}


// =========================
// SHOW ERROR
// =========================

function showError(message) {

    loading.style.display = "none";
    weatherDashboard.style.display = "none";

    errorMessage.style.display = "block";

    errorMessage.innerHTML = `
        <p>❌ ${message}</p>
    `;
}


// =========================
// SHOW WEATHER DASHBOARD
// =========================

function showDashboard() {

    loading.style.display = "none";
    errorMessage.style.display = "none";
    weatherDashboard.style.display = "block";
}


// =========================
// GET CITY COORDINATES
// =========================

async function getCityCoordinates(city) {

    const response = await fetch(
        `${GEOCODING_API}?name=${city}&count=1&language=en&format=json`
    );

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error("City not found");
    }

    return data.results[0];
}


// =========================
// GET WEATHER DATA
// =========================

async function getWeatherData(latitude, longitude) {

    const response = await fetch(

        `${WEATHER_API}?latitude=${latitude}&longitude=${longitude}` +

        `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m` +

        `&hourly=precipitation_probability` +

        `&daily=weather_code,sunrise,sunset,temperature_2m_max,temperature_2m_min` +

        `&timezone=auto`

    );

    if (!response.ok) {
        throw new Error("Weather data could not be loaded");
    }

    return await response.json();
}


// =========================
// UPDATE CURRENT WEATHER
// =========================

function updateCurrentWeather(city, weatherData) {

    const current = weatherData.current;

    const weatherInfo = getWeatherInfo(
        current.weather_code
    );

    cityName.textContent =
        `${city.name}, ${city.country}`;

    date.textContent =
        formatDate(current.time);

    temperature.textContent =
        Math.round(current.temperature_2m);

    weatherCondition.textContent =
        weatherInfo.condition;

    weatherIcon.textContent =
        weatherInfo.icon;

    feelsLike.textContent =
        `${Math.round(current.apparent_temperature)}°C`;

    humidity.textContent =
        `${current.relative_humidity_2m}%`;

    windSpeed.textContent =
        `${Math.round(current.wind_speed_10m)} km/h`;

    sunrise.textContent =
        formatTime(weatherData.daily.sunrise[0]);

    sunset.textContent =
        formatTime(weatherData.daily.sunset[0]);

    rainChance.textContent =
        `${weatherData.hourly.precipitation_probability[0]}%`;
}


// =========================
// UPDATE 5-DAY FORECAST
// =========================

function updateForecast(weatherData) {

    const forecastContainer =
        document.querySelector(".forecast-container");

    forecastContainer.innerHTML = "";

    const daily = weatherData.daily;

    for (let i = 0; i < 5; i++) {

        const weatherInfo =
            getWeatherInfo(daily.weather_code[i]);

        const forecastDate =
            new Date(daily.time[i]);

        const dayName =
            i === 0
                ? "Today"
                : forecastDate.toLocaleDateString("en-US", {
                    weekday: "long"
                });

        forecastContainer.innerHTML += `

            <div class="forecast-card">

                <p>${dayName}</p>

                <span class="forecast-icon">
                    ${weatherInfo.icon}
                </span>

                <h3>
                    ${Math.round(daily.temperature_2m_max[i])}°C
                </h3>

                <p>
                    ${weatherInfo.condition}
                </p>

            </div>

        `;
    }
}


// =========================
// SAVE RECENT SEARCH
// =========================

function saveRecentSearch(city) {

    let searches =
        JSON.parse(localStorage.getItem("recentSearches")) || [];

    searches =
        searches.filter(
            item => item.toLowerCase() !== city.toLowerCase()
        );

    searches.unshift(city);

    searches = searches.slice(0, 5);

    localStorage.setItem(
        "recentSearches",
        JSON.stringify(searches)
    );

    displayRecentSearches();
}


// =========================
// DISPLAY RECENT SEARCHES
// =========================

function displayRecentSearches() {

    const searches =
        JSON.parse(localStorage.getItem("recentSearches")) || [];

    if (searches.length === 0) {
        recentSearches.innerHTML =
            "<p>No recent searches</p>";

        return;
    }

    recentSearches.innerHTML = "";

    searches.forEach(city => {

        const button =
            document.createElement("button");

        button.textContent = city;

        button.addEventListener("click", () => {

            cityInput.value = city;

            searchWeather(city);

        });

        recentSearches.appendChild(button);

    });
}


// =========================
// SEARCH WEATHER
// =========================

async function searchWeather(city) {

    if (!city.trim()) {

        showError("Please enter a city name");

        return;
    }

    try {

        showLoading();

        const cityData =
            await getCityCoordinates(city);

        const weatherData =
            await getWeatherData(
                cityData.latitude,
                cityData.longitude
            );

        updateCurrentWeather(
            cityData,
            weatherData
        );

        updateForecast(
            weatherData
        );

        saveRecentSearch(
            cityData.name
        );

        showDashboard();

    } catch (error) {

        showError(
            "City not found. Please try another city."
        );

    }

}


// =========================
// SEARCH BUTTON
// =========================

searchBtn.addEventListener(
    "click",
    () => {

        searchWeather(
            cityInput.value
        );

    }
);


// =========================
// ENTER KEY SEARCH
// =========================

cityInput.addEventListener(
    "keydown",
    (event) => {

        if (event.key === "Enter") {

            searchWeather(
                cityInput.value
            );

        }

    }
);


// =========================
// DARK MODE
// =========================

themeBtn.addEventListener(
    "click",
    () => {

        document.body.classList.toggle(
            "dark-mode"
        );

        const isDarkMode =
            document.body.classList.contains(
                "dark-mode"
            );

        themeBtn.textContent =
            isDarkMode ? "☀️" : "🌙";

        localStorage.setItem(
            "darkMode",
            isDarkMode
        );

    }
);


// =========================
// LOAD DARK MODE
// =========================

function loadDarkMode() {

    const darkMode =
        localStorage.getItem("darkMode");

    if (darkMode === "true") {

        document.body.classList.add(
            "dark-mode"
        );

        themeBtn.textContent = "☀️";

    }

}


// =========================
// USE CURRENT LOCATION
// =========================

locationBtn.addEventListener(
    "click",
    () => {

        if (!navigator.geolocation) {

            showError(
                "Geolocation is not supported by your browser."
            );

            return;
        }

        showLoading();

        navigator.geolocation.getCurrentPosition(

            async (position) => {

                try {

                    const latitude =
                        position.coords.latitude;

                    const longitude =
                        position.coords.longitude;

                    const weatherData =
                        await getWeatherData(
                            latitude,
                            longitude
                        );

                    const reverseGeocoding =
                        await fetch(
                            `${GEOCODING_API}?name=Faisalabad&count=1`
                        );

                    updateCurrentWeather(
                        {
                            name: "Your Location",
                            country: ""
                        },
                        weatherData
                    );

                    updateForecast(
                        weatherData
                    );

                    showDashboard();

                } catch (error) {

                    showError(
                        "Unable to get location weather."
                    );

                }

            },

            () => {

                showError(
                    "Location permission was denied."
                );

            }

        );

    }
);


// =========================
// INITIALIZE APP
// =========================

loadDarkMode();

displayRecentSearches();

searchWeather("Faisalabad");