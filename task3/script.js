// API Configuration - USE YOUR API KEY HERE
const API_KEY = 'e688dbe4b659a4c452f7e9cae45ee75'; // From your screenshot
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

// DOM Elements
const cityInputEl = document.getElementById('city-input');
const searchBtnEl = document.getElementById('search-btn');
const locationBtnEl = document.getElementById('location-btn');
const currentWeatherEl = document.getElementById('current-weather');
const weatherCardEl = document.getElementById('weather-card');
const loadingEl = document.getElementById('loading');
const errorMessageEl = document.getElementById('error-message');

// Weather display elements
const locationNameEl = document.getElementById('location-name');
const currentDateEl = document.getElementById('current-date');
const currentTempEl = document.getElementById('current-temp');
const weatherIconEl = document.getElementById('weather-icon');
const weatherDescEl = document.getElementById('weather-description');
const humidityEl = document.getElementById('humidity');
const windEl = document.getElementById('wind');
const pressureEl = document.getElementById('pressure');

// Forecast elements
const dailyForecastEl = document.getElementById('daily-forecast');

// Initialize the app
function init() {
    // Set current date
    currentDateEl.textContent = formatDate(new Date());
    
    // Event listeners
    searchBtnEl.addEventListener('click', () => {
        const city = cityInputEl.value.trim();
        if (city) {
            fetchWeatherData(city);
        }
    });
    
    cityInputEl.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            const city = cityInputEl.value.trim();
            if (city) {
                fetchWeatherData(city);
            }
        }
    });
    
    locationBtnEl.addEventListener('click', getLocationWeather);
    
    // Load default weather (London)
    fetchWeatherData('London');
}

// Fetch weather data for a city
async function fetchWeatherData(city) {
    try {
        showLoading();
        hideError();
        
        // Fetch current weather
        const currentWeatherUrl = `${BASE_URL}/weather?q=${city}&appid=${API_KEY}&units=metric`;
        const currentResponse = await fetch(currentWeatherUrl);
        
        if (!currentResponse.ok) {
            throw new Error('City not found');
        }
        
        const currentWeatherData = await currentResponse.json();
        
        // Fetch 5-day forecast
        const forecastUrl = `${BASE_URL}/forecast?q=${city}&appid=${API_KEY}&units=metric`;
        const forecastResponse = await fetch(forecastUrl);
        
        if (!forecastResponse.ok) {
            throw new Error('Forecast data not available');
        }
        
        const forecastData = await forecastResponse.json();
        
        // Update UI
        updateCurrentWeather(currentWeatherData);
        updateDailyForecast(forecastData);
        
        hideLoading();
    } catch (error) {
        showError(error.message);
        hideLoading();
    }
}

// Update current weather display
function updateCurrentWeather(data) {
    const { name, sys, main, weather, wind } = data;
    
    locationNameEl.textContent = `${name}, ${sys.country}`;
    currentTempEl.textContent = Math.round(main.temp);
    weatherIconEl.className = `wi ${getWeatherIconClass(weather[0].icon)}`;
    weatherDescEl.textContent = weather[0].description;
    humidityEl.textContent = `${main.humidity}%`;
    windEl.textContent = `${wind.speed} m/s`;
    pressureEl.textContent = `${main.pressure} hPa`;
    
    weatherCardEl.style.display = 'block';
}

// Update daily forecast display
function updateDailyForecast(data) {
    dailyForecastEl.innerHTML = '';
    
    // Group forecast by day
    const dailyData = {};
    data.list.forEach(item => {
        const date = new Date(item.dt * 1000);
        const dayKey = date.toLocaleDateString();
        
        if (!dailyData[dayKey]) {
            dailyData[dayKey] = {
                date,
                temps: [],
                conditions: [],
                icons: []
            };
        }
        
        dailyData[dayKey].temps.push(item.main.temp);
        dailyData[dayKey].conditions.push(item.weather[0].main);
        dailyData[dayKey].icons.push(item.weather[0].icon);
    });
    
    // Convert to array and get next 5 days (excluding today)
    const today = new Date().toLocaleDateString();
    const forecastDays = Object.keys(dailyData)
        .filter(dayKey => dayKey !== today)
        .slice(0, 5);
    
    forecastDays.forEach(dayKey => {
        const dayData = dailyData[dayKey];
        const avgTemp = dayData.temps.reduce((a, b) => a + b, 0) / dayData.temps.length;
        
        // Get most frequent condition
        const conditionCounts = {};
        dayData.conditions.forEach(cond => {
            conditionCounts[cond] = (conditionCounts[cond] || 0) + 1;
        });
        const mostFrequentCondition = Object.keys(conditionCounts).reduce((a, b) => 
            conditionCounts[a] > conditionCounts[b] ? a : b
        );
        
        // Get corresponding icon
        const conditionIndex = dayData.conditions.indexOf(mostFrequentCondition);
        const icon = dayData.icons[conditionIndex];
        
        const dayItem = document.createElement('div');
        dayItem.className = 'daily-item';
        dayItem.innerHTML = `
            <p class="daily-day">${formatDate(dayData.date, 'EEE')}</p>
            <div class="daily-weather">
                <i class="wi ${getWeatherIconClass(icon)}"></i>
                <span>${mostFrequentCondition}</span>
            </div>
            <div class="daily-temp">${Math.round(avgTemp)}°C</div>
        `;
        
        dailyForecastEl.appendChild(dayItem);
    });
}

// Get weather by current location
function getLocationWeather() {
    if (navigator.geolocation) {
        showLoading();
        navigator.geolocation.getCurrentPosition(
            async (position) => {
                try {
                    const { latitude, longitude } = position.coords;
                    const url = `${BASE_URL}/weather?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric`;
                    
                    const response = await fetch(url);
                    if (!response.ok) throw new Error('Location not found');
                    
                    const data = await response.json();
                    cityInputEl.value = data.name;
                    fetchWeatherData(data.name);
                } catch (error) {
                    showError('Failed to get location weather');
                    hideLoading();
                }
            },
            (error) => {
                showError('Geolocation permission denied');
                hideLoading();
            }
        );
    } else {
        showError('Geolocation is not supported by your browser');
    }
}

// Helper functions
function showLoading() {
    loadingEl.style.display = 'block';
    weatherCardEl.style.display = 'none';
}

function hideLoading() {
    loadingEl.style.display = 'none';
}

function showError(message) {
    errorMessageEl.textContent = message;
    errorMessageEl.style.display = 'block';
    
    setTimeout(() => {
        errorMessageEl.style.display = 'none';
    }, 3000);
}

function hideError() {
    errorMessageEl.style.display = 'none';
}

function formatDate(date, format = 'long') {
    const options = format === 'EEE' 
        ? { weekday: 'short' } 
        : { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    
    return date.toLocaleDateString(undefined, options);
}

function getWeatherIconClass(iconCode) {
    const iconMap = {
        '01d': 'wi-day-sunny',
        '01n': 'wi-night-clear',
        '02d': 'wi-day-cloudy',
        '02n': 'wi-night-alt-cloudy',
        '03d': 'wi-cloud',
        '03n': 'wi-cloud',
        '04d': 'wi-cloudy',
        '04n': 'wi-cloudy',
        '09d': 'wi-rain',
        '09n': 'wi-rain',
        '10d': 'wi-day-rain',
        '10n': 'wi-night-alt-rain',
        '11d': 'wi-thunderstorm',
        '11n': 'wi-thunderstorm',
        '13d': 'wi-snow',
        '13n': 'wi-snow',
        '50d': 'wi-fog',
        '50n': 'wi-fog'
    };
    
    return iconMap[iconCode] || 'wi-day-sunny';
}

// Initialize the app
init();