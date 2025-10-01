import React, { useEffect, useState } from "react";
import { themeConfigs } from "../themeLogic/themeConfig";
import { chooseMode, getTexts } from "../themeLogic/logic";
import { fetchWeatherByCity } from "../services/weatherService";
import "../styles/App.css";
import closeBtn from "../assets/close.png";

const WeatherWindow = () => {
    const [city, setCity] = useState("Bangalore");
    const [weather, setWeather] = useState(null);
    const [overrideMode, setOverrideMode] = useState(null); // "day" | "night" | null
    const [themeMode, setThemeMode] = useState("CLEAR_DAY");

    useEffect(() => {
        async function load() {
            try {
                const w = await fetchWeatherByCity(city);
                setWeather(w);
            } catch (e) {
                console.error("Weather fetch error", e);
            }
        }

        load();
        const id = setInterval(load, 30 * 60 * 1000); // re-fetch every 30 min
        return () => clearInterval(id);
    }, []);

    // update themeMode when weather or override changes
    useEffect(() => {
        if (!weather) return;
        function update() {
            const now = Math.floor(Date.now() / 1000);
            const mode = chooseMode(now, weather, overrideMode);
            setThemeMode(mode);
        }
        update();
        const tick = setInterval(update, 5 * 60 * 1000);
        return () => clearInterval(tick);
    }, [weather, overrideMode]);

    if (!weather) {
        return <div>Loading…</div>;
    }

    const now = Math.floor(Date.now() / 1000);
    const texts = getTexts(now, weather, themeMode);
    const cfg = themeConfigs[themeMode] || themeConfigs.CLEAR_DAY;

    return (
        <div
            className="weather-window"
            style={{
                background: cfg.gradient,
                color: cfg.textColor,
                transition: "background 0.8s ease, color 0.8s ease",
            }}
        >
            <button className="close-btn" onClick={() => window.close()}>
                <img src={closeBtn} alt="Close" />
            </button>
            <div
                style={{ width: "100%", textAlign: "center", marginBottom: 12 }}
            >
                <div style={{ fontSize: "1.5rem", fontWeight: "bold" }}>
                    {city}
                </div>
                <div style={{ fontSize: "1rem", opacity: 0.8 }}>
                    {new Date().toLocaleDateString("en-US", {
                        weekday: "short",
                        month: "long",
                        day: "numeric",
                    })}
                </div>
            </div>
            <div className="weather-main">{texts.main}</div>
            <div className="weather-secondary">{texts.secondary}</div>
        </div>
    );
};

export default WeatherWindow;
