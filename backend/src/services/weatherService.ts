import type { Location, WeatherData } from "@weather-alert/shared";
import dotenv from "dotenv";

dotenv.config();

const TOMORROW_IO_API_KEY = process.env.TOMORROW_IO_API_KEY;
const TOMORROW_IO_BASE_URL = "https://api.tomorrow.io/v4";

// Cache configuration
const CACHE_DURATION_MS = 5 * 60 * 1000; // 5 minutes
const weatherCache = new Map<
  string,
  { data: WeatherData; timestamp: number }
>();
const forecastCache = new Map<
  string,
  { data: WeatherData[]; timestamp: number }
>();

if (!TOMORROW_IO_API_KEY) {
  console.warn("⚠️  TOMORROW_IO_API_KEY not set. Weather API calls will fail.");
  console.warn("⚠️  Check that .env file exists in backend directory");
}

export interface TomorrowIoWeatherResponse {
  data: {
    timelines: Array<{
      timestep: string;
      intervals: Array<{
        startTime: string;
        values: {
          temperature: number;
          temperatureApparent: number;
          windSpeed: number;
          humidity: number;
          precipitationIntensity: number;
          weatherCode: number;
        };
      }>;
    }>;
  };
}

export class WeatherService {
  async getCurrentWeather(location: Location): Promise<WeatherData> {
    const cacheKey = `${location.latitude},${location.longitude}`;

    // Check cache first
    const cached = weatherCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION_MS) {
      console.log(`✅ Cache hit for current weather: ${cacheKey}`);
      return cached.data;
    }

    try {
      const params = new URLSearchParams({
        location: `${location.latitude},${location.longitude}`,
        fields: [
          "temperature",
          "temperatureApparent",
          "windSpeed",
          "humidity",
          "precipitationIntensity",
          "weatherCode",
        ].join(","),
        timesteps: "1h",
        units: "metric",
        apikey: TOMORROW_IO_API_KEY!,
      });

      const response = await fetch(
        `${TOMORROW_IO_BASE_URL}/timelines?${params}`
      );

      if (!response.ok) {
        if (response.status === 429) {
          // If rate limited, return cached data even if expired
          if (cached) {
            console.log(
              `⚠️  Rate limited, using expired cache for: ${cacheKey}`
            );
            return cached.data;
          }
          throw new Error(
            "Tomorrow.io API rate limit exceeded. Please try again later."
          );
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = (await response.json()) as TomorrowIoWeatherResponse;
      const interval = data.data.timelines[0].intervals[0];
      const {
        temperature,
        temperatureApparent,
        windSpeed,
        humidity,
        precipitationIntensity,
        weatherCode,
      } = interval.values;

      const weatherData: WeatherData = {
        temperature,
        temperatureApparent,
        windSpeed,
        humidity,
        precipitation: precipitationIntensity,
        weatherCode,
        time: new Date(interval.startTime),
      };

      // Store in cache
      weatherCache.set(cacheKey, { data: weatherData, timestamp: Date.now() });
      console.log(`💾 Cached current weather for: ${cacheKey}`);
      return weatherData;
    } catch (error: any) {
      console.error("Error fetching weather data:", error.message);

      // If error and we have cached data, return it
      if (cached) {
        console.log(`⚠️  Error occurred, using expired cache for: ${cacheKey}`);
        return cached.data;
      }

      throw new Error(`Failed to fetch weather data: ${error.message}`);
    }
  }

  /**
   * Fetch 3-day forecast for a location
   */
  async getForecast(location: Location): Promise<WeatherData[]> {
    const cacheKey = `${location.latitude},${location.longitude}`;

    // Check cache first
    const cached = forecastCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION_MS) {
      console.log(`✅ Cache hit for forecast: ${cacheKey}`);
      return cached.data;
    }

    try {
      const params = new URLSearchParams({
        location: `${location.latitude},${location.longitude}`,
        fields: [
          "temperature",
          "temperatureApparent",
          "windSpeed",
          "humidity",
          "precipitationIntensity",
          "weatherCode",
        ].join(","),
        timesteps: "1h",
        units: "metric",
        apikey: TOMORROW_IO_API_KEY!,
        // Get 72 hours (3 days) of forecast
        endTime: new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString(),
      });

      const response = await fetch(
        `${TOMORROW_IO_BASE_URL}/timelines?${params}`
      );

      if (!response.ok) {
        if (response.status === 429) {
          // If rate limited, return cached data even if expired
          if (cached) {
            console.log(
              `⚠️  Rate limited, using expired cache for forecast: ${cacheKey}`
            );
            return cached.data;
          }
          throw new Error(
            "Tomorrow.io API rate limit exceeded. Please try again later."
          );
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = (await response.json()) as TomorrowIoWeatherResponse;

      const forecastData = data.data.timelines[0].intervals.map((interval) => {
        const {
          temperature,
          temperatureApparent,
          windSpeed,
          humidity,
          precipitationIntensity,
          weatherCode,
        } = interval.values;

        return {
          temperature,
          temperatureApparent,
          windSpeed,
          humidity,
          precipitation: precipitationIntensity,
          weatherCode,
          time: new Date(interval.startTime),
        };
      });

      // Store in cache
      forecastCache.set(cacheKey, {
        data: forecastData,
        timestamp: Date.now(),
      });
      console.log(`💾 Cached forecast for: ${cacheKey}`);

      return forecastData;
    } catch (error: any) {
      console.error("Error fetching forecast:", error.message);

      // If error and we have cached data, return it
      if (cached) {
        console.log(
          `⚠️  Error occurred, using expired cache for forecast: ${cacheKey}`
        );
        return cached.data;
      }

      throw new Error(`Failed to fetch forecast: ${error.message}`);
    }
  }
}

export const weatherService = new WeatherService();
