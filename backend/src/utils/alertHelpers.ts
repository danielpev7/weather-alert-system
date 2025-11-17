import type {
  Alert,
  AlertOperator,
  AlertWithStatus,
  WeatherCondition,
  WeatherData,
} from "@weather-alert/shared";

/**
 * Format a raw Prisma alert to an Alert object
 */
export function formatAlert(alert: any): Alert {
  const {
    id,
    userId,
    name,
    location,
    condition,
    operator,
    threshold,
    createdAt,
    updatedAt,
  } = alert;

  return {
    id,
    userId,
    name,
    location: JSON.parse(location),
    condition: condition as WeatherCondition,
    operator: operator as AlertOperator,
    threshold,
    createdAt,
    updatedAt,
  };
}

/**
 * Format a raw Prisma alert to an AlertWithStatus object
 */
export function formatAlertWithStatus(alert: any): AlertWithStatus {
  const { currentStatus, currentValue, lastChecked } = alert;

  return {
    ...formatAlert(alert),
    currentStatus,
    currentValue,
    lastChecked,
  };
}

/**
 * Extract the weather value based on the condition type
 */
export function getWeatherValue(
  weather: WeatherData,
  condition: WeatherCondition
): number {
  switch (condition) {
    case "temperature":
      return weather.temperature;
    case "temperatureApparent":
      return weather.temperatureApparent;
    case "windSpeed":
      return weather.windSpeed;
    case "humidity":
      return weather.humidity;
    case "precipitation":
      return weather.precipitation;
    default:
      return 0;
  }
}

/**
 * Evaluate if a condition is met based on operator and threshold
 */
export function evaluateCondition(
  value: number,
  operator: AlertOperator,
  threshold: number
): boolean {
  switch (operator) {
    case "greater_than":
      return value > threshold;
    case "less_than":
      return value < threshold;
    case "equals":
      return Math.abs(value - threshold) < 0.01;
    default:
      return false;
  }
}
