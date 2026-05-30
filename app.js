// ══════════════════════════════════════════
//  WeatherNow — app.js
//  OpenWeatherMap API integration
// ══════════════════════════════════════════

// ⚠️  APNA API KEY YAHAN DAALO
// Free API key milti hai: https://openweathermap.org/api
// Sign up karo → "Current Weather Data" subscribe karo (free) → API key copy karo
const API_KEY = '160b296c224c5a568ed65d63d237c40f';

const BASE_URL = 'https://api.openweathermap.org/data/2.5';

// ── Weather Icon Map ──
const weatherIcons = {
    'Clear':        '☀️',
    'Clouds':       '☁️',
    'Rain':         '🌧️',
    'Drizzle':      '🌦️',
    'Thunderstorm': '⛈️',
    'Snow':         '❄️',
    'Mist':         '🌫️',
    'Fog':          '🌫️',
    'Haze':         '🌫️',
    'Smoke':        '🌫️',
    'Dust':         '🌪️',
    'Sand':         '🌪️',
    'Tornado':      '🌪️',
};

function getIcon(main) {
    return weatherIcons[main] || '🌡️';
}

// ── DOM Elements ──
const searchInput = document.getElementById('searchInput');
const searchBtn   = document.getElementById('searchBtn');
const themeToggle = document.getElementById('themeToggle');
const errorMsg    = document.getElementById('errorMsg');

// ── Theme Toggle ──
themeToggle.addEventListener('click', () => {
    const html = document.documentElement;
    const isDark = html.getAttribute('data-theme') === 'dark';
    html.setAttribute('data-theme', isDark ? 'light' : 'dark');
    themeToggle.textContent = isDark ? '🌙' : '☀️';
});

// ── Search ──
searchBtn.addEventListener('click', () => {
    const city = searchInput.value.trim();
    if (city) loadCity(city);
});

searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        const city = searchInput.value.trim();
        if (city) loadCity(city);
    }
});

// ── Show Error ──
function showError(msg) {
    errorMsg.textContent = msg;
    errorMsg.style.display = 'block';
    setTimeout(() => errorMsg.style.display = 'none', 4000);
}

// ── Update Hero Card ──
function updateHero(data) {
    document.getElementById('heroCity').textContent      = data.name;
    document.getElementById('heroCountry').textContent   = data.sys.country;
    document.getElementById('heroTemp').textContent      = `${Math.round(data.main.temp)}°C`;
    document.getElementById('heroCondition').textContent = data.weather[0].description;
    document.getElementById('heroIcon').textContent      = getIcon(data.weather[0].main);
    document.getElementById('heroHumidity').textContent  = `💧 ${data.main.humidity}%`;
    document.getElementById('heroWind').textContent      = `💨 ${Math.round(data.wind.speed * 3.6)} km/h`;
    document.getElementById('heroFeels').textContent     = `🌡️ ${Math.round(data.main.feels_like)}°C feels like`;
}

// ── Update Forecast ──
function updateForecast(forecastData) {
    const grid = document.getElementById('forecastGrid');
    grid.innerHTML = '';

    // Group by day — pick one entry per day (noon)
    const days = {};
    forecastData.list.forEach(item => {
        const date = new Date(item.dt * 1000);
        const dayKey = date.toDateString();
        const hour = date.getHours();
        if (!days[dayKey] || Math.abs(hour - 12) < Math.abs(new Date(days[dayKey].dt * 1000).getHours() - 12)) {
            days[dayKey] = item;
        }
    });

    const entries = Object.values(days).slice(0, 5);

    entries.forEach((item, i) => {
        const date = new Date(item.dt * 1000);
        const dayName = i === 0 ? 'Today' : date.toLocaleDateString('en-US', { weekday: 'short' });
        const icon = getIcon(item.weather[0].main);
        const temp = Math.round(item.main.temp);
        const desc = item.weather[0].description;

        const card = document.createElement('div');
        card.className = 'forecast-card';
        card.style.animationDelay = `${i * 0.08}s`;
        card.innerHTML = `
            <p class="f-day">${dayName}</p>
            <p class="f-icon">${icon}</p>
            <p class="f-temp">${temp}°C</p>
            <p class="f-desc">${desc}</p>
        `;
        grid.appendChild(card);
    });
}

// ── Main Load Function ──
async function loadCity(city) {
    // API key check
    if (API_KEY === 'YOUR_API_KEY_HERE') {
        showError('⚠️ Pehle app.js mein apna OpenWeatherMap API key daalo!');
        loadDemoData(city);
        return;
    }

    try {
        // Current weather
        const weatherRes = await fetch(
            `${BASE_URL}/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`
        );
        if (!weatherRes.ok) throw new Error('City not found');
        const weatherData = await weatherRes.json();
        updateHero(weatherData);

        // 5-day forecast
        const forecastRes = await fetch(
            `${BASE_URL}/forecast?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`
        );
        const forecastData = await forecastRes.json();
        updateForecast(forecastData);

    } catch (err) {
        showError(`City "${city}" nahi mili. Dobara check karo.`);
    }
}

// ── Demo Data (jab API key na ho) ──
function loadDemoData(city) {
    const demos = {
        'London':   { temp: 16, condition: 'Partly Cloudy', icon: '⛅', humidity: 72, wind: 18, feels: 14, country: 'GB' },
        'Paris':    { temp: 20, condition: 'Sunny',         icon: '☀️', humidity: 55, wind: 12, feels: 19, country: 'FR' },
        'Tokyo':    { temp: 24, condition: 'Cloudy',        icon: '☁️', humidity: 68, wind: 14, feels: 23, country: 'JP' },
        'New York': { temp: 19, condition: 'Clear',         icon: '☀️', humidity: 60, wind: 22, feels: 18, country: 'US' },
        'Dubai':    { temp: 41, condition: 'Sunny',         icon: '☀️', humidity: 40, wind: 10, feels: 43, country: 'AE' },
        'Karachi':  { temp: 34, condition: 'Hazy',          icon: '🌫️', humidity: 65, wind: 16, feels: 37, country: 'PK' },
        'Sydney':   { temp: 22, condition: 'Sunny',         icon: '☀️', humidity: 58, wind: 20, feels: 21, country: 'AU' },
        'Berlin':   { temp: 14, condition: 'Rainy',         icon: '🌧️', humidity: 80, wind: 25, feels: 12, country: 'DE' },
    };

    const d = demos[city] || { temp: 20, condition: 'Clear', icon: '☀️', humidity: 60, wind: 15, feels: 19, country: '??' };

    document.getElementById('heroCity').textContent      = city;
    document.getElementById('heroCountry').textContent   = d.country;
    document.getElementById('heroTemp').textContent      = `${d.temp}°C`;
    document.getElementById('heroCondition').textContent = d.condition;
    document.getElementById('heroIcon').textContent      = d.icon;
    document.getElementById('heroHumidity').textContent  = `💧 ${d.humidity}%`;
    document.getElementById('heroWind').textContent      = `💨 ${d.wind} km/h`;
    document.getElementById('heroFeels').textContent     = `🌡️ ${d.feels}°C feels like`;

    // Demo forecast
    const grid = document.getElementById('forecastGrid');
    grid.innerHTML = '';
    const days = ['Today','Mon','Tue','Wed','Thu'];
    const icons = ['⛅','☀️','🌧️','☁️','🌦️'];
    const temps = [d.temp, d.temp+2, d.temp-3, d.temp+1, d.temp-1];
    days.forEach((day, i) => {
        const card = document.createElement('div');
        card.className = 'forecast-card';
        card.style.animationDelay = `${i * 0.08}s`;
        card.innerHTML = `
            <p class="f-day">${day}</p>
            <p class="f-icon">${icons[i]}</p>
            <p class="f-temp">${temps[i]}°C</p>
            <p class="f-desc">Demo data</p>
        `;
        grid.appendChild(card);
    });
}

// ── Init ──
loadCity('London');