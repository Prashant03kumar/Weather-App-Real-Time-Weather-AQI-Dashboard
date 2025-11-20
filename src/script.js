document.addEventListener("DOMContentLoaded", () => {
  const cityInput = document.getElementById("city-input");
  const getWeatherBtn = document.getElementById("get-weather");
  const cityNameDisplay = document.getElementById("city-name");
  const weatherInfo = document.getElementById("weather-info");
  const weatherImage = document.getElementById("weather-image");
  const temperature = document.getElementById("temperature");
  const description = document.getElementById("description");
  const errorMessage = document.getElementById("error-message");

  const API_KEY = "b32d5e95b7b3b83e1348dd0290b04845";

  getWeatherBtn.addEventListener("click", async () => {
    const city = cityInput.value.trim();
    if (!city) {
      alert("Please enter a city name!");
      return;
    }

    // it may throw an error
    // server/database is always in another continent
    try {
      const weatherData = await fetchWeatherData(city);
      displayWeatherData(weatherData);
    } catch (error) {
      showError();
    }
  });

  async function fetchWeatherData(city) {
    // it will gets the data
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}`;

    const response = await fetch(url);
    console.log(typeof response);
    // console.log(response);

    if (!response.ok) {
      throw new Error("City Not Found!");
    }

    // conver our response in processable data
    const data = await response.json();
    return data;
  }

  async function displayWeatherData(data) {
    // this will display the data
    console.log(data);
    const { name, main, weather, coord } = data;
    cityNameDisplay.textContent = name;

    //unlock diplay
    cityNameDisplay.classList.remove("hidden");
    errorMessage.classList.add("hidden");

    weatherInfo.classList.remove("hidden");
    temperature.textContent = `Temperature : ${main.temp}`;
    description.textContent = `Weather : ${weather[0].description}`;

    //display image
    const iconCode = weather[0].icon;
    const iconURL = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;

    weatherImage.classList.remove("hidden");
    weatherImage.innerHTML = `<img src="${iconURL}" class="w-full max-h-24 object-cover" />`;

    const weatherMain = weather[0].main; // e.g. "Rain", "Clear"
    updateBackground(weatherMain);

    // fetch AQI
    const aqiData = await fetchAQI(coord.lat, coord.lon);
    const aqiValue = aqiData.list[0].main.aqi;

    document.getElementById(
      "aqi"
    ).textContent = `AQI : ${aqiValue} (${aqiMeaning(aqiValue)})`;
  }

  function updateBackground(weatherMain) {
    const appBox = document.getElementById("app-box");
    appBox.classList.remove(
      //removing all the backgrounds
      "bg-clear",
      "bg-clouds",
      "bg-rain",
      "bg-snow",
      "bg-thunder",
      "bg-mist"
    );

    switch (weatherMain) {
      case "Clear":
        appBox.classList.add("bg-clear");
        break;
      case "Clouds":
        appBox.classList.add("bg-clouds");
        break;
      case "Rain":
      case "Drizzle":
        appBox.classList.add("bg-rain");
        break;
      case "Snow":
        appBox.classList.add("bg-snow");
        break;
      case "Thunderstorm":
        appBox.classList.add("bg-thunder");
        break;
      case "Mist":
      case "Fog":
      case "Haze":
        appBox.classList.add("bg-mist");
        break;
    }
  }

  async function fetchAQI(lat, lon) {
    const url = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`;

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error("AQI not found!");
    }

    const data = await response.json(); // wait until we get our data
    return data;
  }
  function aqiMeaning(value) {
    switch (value) {
      case 1:
        return "Good 😊";
      case 2:
        return "Fair 🙂";
      case 3:
        return "Moderate 😐";
      case 4:
        return "Poor 😷";
      case 5:
        return "Very Poor 🤢";
      default:
        return "Unknown";
    }
  }

  function showError() {
    weatherInfo.classList.add("hidden");
    cityNameDisplay.classList.add("hidden");
    document.getElementById("weather-image").classList.add("hidden"); // hide image
    errorMessage.classList.remove("hidden");
  }
});
