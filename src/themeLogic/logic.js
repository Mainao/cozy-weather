export const ThemeMode = {
    DAWN: "DAWN",
    DAY: "DAY",
    DUSK: "DUSK",
    NIGHT: "NIGHT",

    CLEAR_DAY: "CLEAR_DAY",
    CLOUDY_DAY: "CLOUDY_DAY",
    RAINY_DAY: "RAINY_DAY",
    STORMY_DAY: "STORMY_DAY",
    SNOW_DAY: "SNOW_DAY",
    FOG_DAY: "FOG_DAY",

    CLEAR_NIGHT: "CLEAR_NIGHT",
    CLOUDY_NIGHT: "CLOUDY_NIGHT",
    RAINY_NIGHT: "RAINY_NIGHT",
    STORMY_NIGHT: "STORMY_NIGHT",
    SNOW_NIGHT: "SNOW_NIGHT",
    FOG_NIGHT: "FOG_NIGHT",
};

const TRANSITION_RATIO = 0.15;

function formatDuration(sec) {
    if (sec <= 0) return "0m";
    const hrs = Math.floor(sec / 3600);
    const mins = Math.floor((sec % 3600) / 60);
    if (hrs > 0) return `${hrs}h ${mins}m`;
    return `${mins}m`;
}

export function chooseMode(now, weather, overrideMode) {
    const cond = (weather.condition || "").toLowerCase();
    const isRain = cond.includes("rain") || cond.includes("drizzle");
    const isSnow = cond.includes("snow");
    const isCloud = cond.includes("cloud") || cond.includes("overcast");
    const isFog =
        cond.includes("fog") || cond.includes("mist") || cond.includes("haze");

    if (overrideMode === "day") {
        return ThemeMode.CLEAR_DAY;
    }
    if (overrideMode === "night") {
        return ThemeMode.CLEAR_NIGHT;
    }

    if (now < weather.sunrise) {
        if (isSnow) return ThemeMode.SNOW_NIGHT;
        if (isRain) return ThemeMode.RAINY_NIGHT;
        if (isCloud) return ThemeMode.CLOUDY_NIGHT;
        if (isFog) return ThemeMode.FOG_NIGHT;
        return ThemeMode.CLEAR_NIGHT;
    }
    if (now > weather.sunset) {
        if (isSnow) return ThemeMode.SNOW_NIGHT;
        if (isRain) return ThemeMode.RAINY_NIGHT;
        if (isCloud) return ThemeMode.CLOUDY_NIGHT;
        if (isFog) return ThemeMode.FOG_NIGHT;
        return ThemeMode.CLEAR_NIGHT;
    }

    const daySpan = weather.sunset - weather.sunrise;
    const sinceSun = now - weather.sunrise;
    const frac = sinceSun / daySpan;

    if (frac < TRANSITION_RATIO) {
        return ThemeMode.DAWN;
    }
    if (frac > 1 - TRANSITION_RATIO) {
        return ThemeMode.DUSK;
    }

    if (isSnow) return ThemeMode.SNOW_DAY;
    if (isRain) return ThemeMode.RAINY_DAY;
    if (isCloud) return ThemeMode.CLOUDY_DAY;
    if (isFog) return ThemeMode.FOG_DAY;

    return ThemeMode.CLEAR_DAY;
}

export function getTexts(now, weather, mode) {
    const rounded = Math.round(weather.temp);
    switch (mode) {
        case ThemeMode.CLEAR_DAY:
        case ThemeMode.CLOUDY_DAY:
        case ThemeMode.RAINY_DAY:
        case ThemeMode.STORMY_DAY:
        case ThemeMode.SNOW_DAY:
        case ThemeMode.FOG_DAY:
            return {
                main: `${rounded} °C`,
                secondary: `Sunset in ${formatDuration(weather.sunset - now)}`,
            };

        case ThemeMode.DAWN:
            return {
                main: `${rounded} °C`,
                secondary: `Sunrise in ${formatDuration(weather.sunrise - now)}`,
            };
        case ThemeMode.DUSK:
            return {
                main: `${rounded} °C`,
                secondary: `Sunset in ${formatDuration(weather.sunset - now)}`,
            };

        case ThemeMode.CLEAR_NIGHT:
        case ThemeMode.CLOUDY_NIGHT:
        case ThemeMode.RAINY_NIGHT:
        case ThemeMode.STORMY_NIGHT:
        case ThemeMode.SNOW_NIGHT:
        case ThemeMode.FOG_NIGHT:
            const untilSunrise = weather.sunrise + 24 * 3600 - now;
            return {
                main: `${rounded} °C`,
                secondary: `Sunrise in ${formatDuration(untilSunrise)}`,
            };

        case ThemeMode.NIGHT:
        default:
            return {
                main: `${rounded} °C`,
                secondary: "",
            };
    }
}
