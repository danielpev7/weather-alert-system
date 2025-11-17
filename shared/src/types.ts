// Weather condition types
export type WeatherCondition =
  | "temperature"
  | "temperatureApparent"
  | "windSpeed"
  | "humidity"
  | "precipitation";

export type AlertOperator = "greater_than" | "less_than" | "equals";

export type AlertStatus = "triggered" | "not_triggered";

// Location interface
export interface Location {
  latitude: number;
  longitude: number;
  name?: string;
}

// Alert interface
export interface Alert {
  id: string;
  userId: string;
  location: Location;
  condition: WeatherCondition;
  operator: AlertOperator;
  threshold: number;
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

// Alert with current status
export interface AlertWithStatus extends Alert {
  currentStatus: AlertStatus;
  currentValue?: number;
  lastChecked?: Date;
  lastTriggeredAt?: Date;
}

// Forecast alert trigger
export interface ForecastTrigger {
  time: Date;
  value: number;
  willTrigger: boolean;
}

// Alert with forecast
export interface AlertWithForecast extends AlertWithStatus {
  forecast: ForecastTrigger[];
}

// Weather data from Tomorrow.io
export interface WeatherData {
  temperature: number;
  temperatureApparent: number; // Feels like temperature
  windSpeed: number;
  humidity: number;
  precipitation: number;
  weatherCode: number;
  time: Date;
}

// Current weather response
export interface CurrentWeatherResponse {
  location: Location;
  weather: WeatherData;
}

// Alert history entry
export interface AlertHistory {
  id: string;
  alertId: string;
  triggeredAt: Date;
  value: number;
  condition: WeatherCondition;
  threshold: number;
}

// API Request/Response types
export interface CreateAlertRequest {
  name: string;
  location: Location;
  condition: WeatherCondition;
  operator: AlertOperator;
  threshold: number;
}

export interface UpdateAlertRequest extends Partial<CreateAlertRequest> {}

export interface AlertResponse {
  alert: Alert;
}

export interface AlertsResponse {
  alerts: AlertWithStatus[];
}

export interface AlertForecastResponse {
  alert: AlertWithForecast;
}

export interface WeatherResponse {
  weather: WeatherData;
  location: Location;
}

// User (simplified - can be extended with proper auth)
export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
}

// Error response
export interface ErrorResponse {
  error: string;
  message: string;
  statusCode: number;
}
