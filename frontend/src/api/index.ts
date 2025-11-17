import axios from 'axios';
import type {
  AlertWithStatus,
  AlertWithForecast,
  CreateAlertRequest,
  UpdateAlertRequest,
  WeatherData,
  Location
} from '@weather-alert/shared';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL
});

// Add user ID to all requests
api.interceptors.request.use((config) => {
  const userStr = localStorage.getItem('weather_alert_user');
  if (userStr) {
    try {
      const user = JSON.parse(userStr);
      config.headers['X-User-Id'] = user.id;
    } catch (e) {
      // Ignore parsing errors
    }
  }
  return config;
});

// Add response interceptor to handle errors with better messages
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const status = error.response.status;
      const message = error.response.data?.message || error.response.data?.error;
      
      // Check if it's a rate limit error
      if (status === 500 && message && message.includes('rate limit')) {
        error.message = '⏱️ Weather API rate limit reached. Please wait a few minutes before making new requests.';
      } else if (status === 500 && message && message.includes('Failed to fetch weather')) {
        error.message = '⏱️ Unable to fetch new weather data. This is likely due to API rate limiting. Please try again later.';
      } else if (status === 500) {
        error.message = 'Server error. Please try again in a few moments.';
      } else if (status === 429) {
        error.message = '⏱️ Too many requests. Please wait a moment before trying again.';
      } else if (message) {
        error.message = message;
      }
    }
    return Promise.reject(error);
  }
);

// Weather API
export const weatherApi = {
  getCurrentWeather: async (latitude: number, longitude: number, name?: string) => {
    const { data } = await api.get<{ location: Location; weather: WeatherData }>(
      '/weather/current',
      {
        params: { latitude, longitude, name }
      }
    );
    return data;
  },

  getForecast: async (latitude: number, longitude: number, name?: string) => {
    const { data } = await api.get<{ location: Location; forecast: WeatherData[] }>(
      '/weather/forecast',
      {
        params: { latitude, longitude, name }
      }
    );
    return data;
  }
};

// Alerts API
export const alertsApi = {
  getAlerts: async () => {
    const { data } = await api.get<{ alerts: AlertWithStatus[] }>('/alerts');
    return data.alerts;
  },

  getAlert: async (id: string) => {
    const { data } = await api.get<{ alert: AlertWithStatus }>(`/alerts/${id}`);
    return data.alert;
  },

  createAlert: async (alertData: CreateAlertRequest) => {
    const { data } = await api.post<{ alert: AlertWithStatus }>('/alerts', alertData);
    return data.alert;
  },

  updateAlert: async (id: string, alertData: UpdateAlertRequest) => {
    const { data } = await api.put<{ alert: AlertWithStatus }>(`/alerts/${id}`, alertData);
    return data.alert;
  },

  deleteAlert: async (id: string) => {
    await api.delete(`/alerts/${id}`);
  },

  getAlertForecast: async (id: string) => {
    const { data} = await api.get<{ alert: AlertWithForecast }>(`/alerts/${id}/forecast`);
    return data.alert;
  },

  getAlertHistory: async (id: string) => {
    const { data } = await api.get(`/alerts/${id}/history`);
    return data.history;
  },

  evaluateAlert: async (id: string) => {
    const { data } = await api.post<{ alert: AlertWithStatus }>(`/alerts/${id}/evaluate`);
    return data.alert;
  }
};

