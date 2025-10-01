const API_KEY = "b170507df2d546efadd1a65b4a92cfe6";
const BASE = "https://api.openweathermap.org/data/2.5";

export async function fetchWeatherByCity(city) {
    const url = `${BASE}/weather?q=${city}&units=metric&appid=${API_KEY}`;
    const resp = await fetch(url);
    if (!resp.ok) {
        throw new Error("Weather API error: " + resp.statusText);
    }
    const d = await resp.json();
    return {
        temp: d.main.temp,
        condition: d.weather[0].main,
        sunrise: d.sys.sunrise,
        sunset: d.sys.sunset,
    };
}
