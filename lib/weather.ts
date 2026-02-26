// Map of Indian areas to approximate coordinates (latitude, longitude)
const AREA_COORDINATES: Record<string, [number, number]> = {
  // Northern Region
  "Delhi": [28.7041, 77.1025],
  "Haryana": [29.5673, 76.2342],
  "Punjab": [31.1471, 75.3412],
  "Himachal Pradesh": [32.2431, 77.1892],
  "Chandigarh": [30.7333, 76.7794],
  "Rajasthan": [27.0238, 74.2179],
  "Uttar Pradesh": [26.8467, 80.9462],
  "Uttarakhand": [30.0668, 79.0193],
  "J&K and Ladakh": [33.7782, 76.5770],

  // Western Region
  "Gujarat": [22.2587, 71.1924],
  "Maharashtra": [19.7515, 75.7139],
  "Goa": [15.2993, 73.8243],
  "Dadra & Nagar Haveli": [20.1809, 73.0295],

  // Southern Region
  "Telangana": [17.3850, 78.4867],
  "Andhra Pradesh": [15.9129, 79.7400],
  "Karnataka": [15.3173, 75.7139],
  "Tamil Nadu": [11.1271, 78.6569],
  "Kerala": [10.8505, 76.2711],
  "Puducherry": [12.5920, 79.8496],
  "Lakshadweep": [10.5667, 72.7417],

  // Eastern Region
  "West Bengal": [24.8765, 88.3667],
  "Odisha": [20.2961, 85.8245],
  "Jharkhand": [23.6102, 85.2799],
  "Bihar": [25.0961, 85.3131],
  "Sikkim": [28.1535, 88.5891],

  // North-Eastern Region
  "Assam": [26.2006, 92.9376],
  "Arunachal Pradesh": [28.2180, 94.7278],
  "Manipur": [24.6637, 93.9063],
  "Meghalaya": [25.4670, 91.3662],
  "Mizoram": [23.8103, 93.0289],
  "Nagaland": [26.1584, 94.5624],
  "Tripura": [23.9408, 91.9882],
};

export interface WeatherContext {
  windSpeed: number;
  rainfall: number;
  temperature: number;
  humidity: number;
  weatherCode: number;
  description: string;
}

export interface ValidationResult {
  isLikely: boolean;
  reason: string;
  weatherData: WeatherContext;
  confidence: number;
}

async function getCoordinatesForArea(area: string): Promise<[number, number] | null> {
  // Exact match
  if (AREA_COORDINATES[area]) {
    return AREA_COORDINATES[area];
  }

  // Fuzzy match
  const areaLower = area.toLowerCase();
  for (const [key, coords] of Object.entries(AREA_COORDINATES)) {
    if (key.toLowerCase().includes(areaLower) || areaLower.includes(key.toLowerCase())) {
      return coords;
    }
  }

  return null;
}

function interpretWeatherCode(code: number): string {
  const codeMap: Record<number, string> = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Foggy",
    48: "Depositing rime fog",
    51: "Light drizzle",
    53: "Moderate drizzle",
    55: "Dense drizzle",
    61: "Slight rain",
    63: "Moderate rain",
    65: "Heavy rain",
    71: "Slight snow",
    73: "Moderate snow",
    75: "Heavy snow",
    77: "Snow grains",
    80: "Slight rain showers",
    81: "Moderate rain showers",
    82: "Violent rain showers",
    85: "Slight snow showers",
    86: "Heavy snow showers",
    95: "Thunderstorm",
    96: "Thunderstorm with slight hail",
    99: "Thunderstorm with heavy hail",
  };
  return codeMap[code] || "Unknown weather";
}

export async function getWeatherForArea(area: string): Promise<WeatherContext> {
  try {
    const coordinates = await getCoordinatesForArea(area);

    if (!coordinates) {
      return {
        windSpeed: 0,
        rainfall: 0,
        temperature: 0,
        humidity: 0,
        weatherCode: 0,
        description: "No data",
      };
    }

    const [lat, lon] = coordinates;

    // Use Open-Meteo API (free, no key required)
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,precipitation&temperature_unit=celsius&timezone=auto`;

    const response = await fetch(weatherUrl);
    if (!response.ok) {
      throw new Error(`Weather API failed: ${response.status}`);
    }

    const data = await response.json();
    const current = data.current;

    return {
      windSpeed: current.wind_speed_10m || 0,
      rainfall: current.precipitation || 0,
      temperature: current.temperature_2m || 0,
      humidity: current.relative_humidity_2m || 0,
      weatherCode: current.weather_code || 0,
      description: interpretWeatherCode(current.weather_code || 0),
    };
  } catch (error) {
    console.error("[Weather Service] Error fetching weather data:", error);
    return {
      windSpeed: 0,
      rainfall: 0,
      temperature: 0,
      humidity: 0,
      weatherCode: 0,
      description: "Service error",
    };
  }
}

export async function validateOutageWithWeather(
  area: string,
  reportedBy: string
): Promise<ValidationResult> {
  try {
    const coordinates = await getCoordinatesForArea(area);

    if (!coordinates) {
      return {
        isLikely: true,
        reason: "Area not recognized in database. Cannot validate with weather data.",
        weatherData: {
          windSpeed: 0,
          rainfall: 0,
          temperature: 0,
          humidity: 0,
          weatherCode: 0,
          description: "No data",
        },
        confidence: 0,
      };
    }

    const [lat, lon] = coordinates;

    // Use Open-Meteo API (free, no key required)
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,precipitation&temperature_unit=celsius&timezone=auto`;

    const response = await fetch(weatherUrl);
    if (!response.ok) {
      throw new Error(`Weather API failed: ${response.status}`);
    }

    const data = await response.json();
    const current = data.current;

    const weatherData: WeatherContext = {
      windSpeed: current.wind_speed_10m || 0,
      rainfall: current.precipitation || 0,
      temperature: current.temperature_2m || 0,
      humidity: current.relative_humidity_2m || 0,
      weatherCode: current.weather_code || 0,
      description: interpretWeatherCode(current.weather_code || 0),
    };

    // Validation logic: High wind or heavy rain increases likelihood of real outage
    const hasHighWind = weatherData.windSpeed > 30; // >30 km/h suggests severe weather
    const hasHeavyRain = weatherData.rainfall > 10; // >10mm suggests heavy rain
    const hasStorm = [80, 81, 82, 85, 86, 95, 96, 99].includes(weatherData.weatherCode); // Storm codes

    const isLikelyReal = hasHighWind || hasHeavyRain || hasStorm;

    let reason = "Weather Analysis: ";
    if (isLikelyReal) {
      reason += `High wind speed (${weatherData.windSpeed.toFixed(1)} km/h) and/or heavy precipitation (${weatherData.rainfall.toFixed(1)} mm) suggests this is likely a legitimate outage caused by severe weather conditions.`;
    } else {
      reason += `Normal weather conditions (Wind: ${weatherData.windSpeed.toFixed(1)} km/h, Rain: ${weatherData.rainfall.toFixed(1)} mm). This complaint might need further investigation as weather doesn't explain the outage.`;
    }

    return {
      isLikely: isLikelyReal,
      reason,
      weatherData,
      confidence: 0.85,
    };
  } catch (error) {
    console.error("[Weather Service] Error validating outage:", error);
    return {
      isLikely: true, // Default to true for safety (assume outage is real)
      reason: "Weather validation service unavailable. Defaulting to considering outage as legitimate.",
      weatherData: {
        windSpeed: 0,
        rainfall: 0,
        temperature: 0,
        humidity: 0,
        weatherCode: 0,
        description: "Service error",
      },
      confidence: 0,
    };
  }
}
