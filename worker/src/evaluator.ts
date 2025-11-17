import { PrismaClient } from "@prisma/client";
import type {
  AlertOperator,
  Location,
  WeatherCondition,
  WeatherData,
} from "@weather-alert/shared";
import axios from "axios";

const prisma = new PrismaClient();

const TOMORROW_IO_API_KEY = process.env.TOMORROW_IO_API_KEY;
const TOMORROW_IO_BASE_URL = "https://api.tomorrow.io/v4";

interface EvaluationResult {
  total: number;
  triggered: number;
  notTriggered: number;
  errors: number;
}

export class AlertEvaluator {
  async evaluateAllAlerts(): Promise<EvaluationResult> {
    const alerts = await prisma.alert.findMany();

    const result: EvaluationResult = {
      total: alerts.length,
      triggered: 0,
      notTriggered: 0,
      errors: 0,
    };

    for (const alert of alerts) {
      try {
        const isTriggered = await this.evaluateAlert(alert);
        if (isTriggered) {
          result.triggered++;
        } else {
          result.notTriggered++;
        }
      } catch (error) {
        console.error(`Error evaluating alert ${alert.id}:`, error);
        result.errors++;
      }
    }
    return result;
  }

  private async evaluateAlert(alert: any): Promise<boolean> {
    const location =
      typeof alert.location === "string"
        ? JSON.parse(alert.location)
        : (alert.location as Location);

    const weather = await this.getCurrentWeather(location);
    const value = this.getWeatherValue(
      weather,
      alert.condition as WeatherCondition
    );
    const isTriggered = this.evaluateCondition(
      value,
      alert.operator as AlertOperator,
      alert.threshold
    );

    const newStatus = isTriggered ? "triggered" : "not_triggered";
    const previousStatus = alert.currentStatus;

    await prisma.alert.update({
      where: { id: alert.id },
      data: {
        currentStatus: newStatus,
        currentValue: value,
        lastChecked: new Date(),
      },
    });

    // If status changed from not_triggered to triggered, record in history
    if (previousStatus !== "triggered" && newStatus === "triggered") {
      await prisma.alertHistory.create({
        data: {
          alertId: alert.id,
          value,
          condition: alert.condition,
          threshold: alert.threshold,
        },
      });

      console.log(
        `🚨 Alert triggered: ${alert.name} (${alert.condition} ${alert.operator} ${alert.threshold})`
      );
    }
    return isTriggered;
  }

  private async getCurrentWeather(location: Location): Promise<WeatherData> {
    try {
      const response = await axios.get(`${TOMORROW_IO_BASE_URL}/timelines`, {
        params: {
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
          apikey: TOMORROW_IO_API_KEY,
        },
      });

      const interval = response.data.data.timelines[0].intervals[0];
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
    } catch (error: any) {
      throw new Error(`Failed to fetch weather data: ${error.message}`);
    }
  }

  private getWeatherValue(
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

  private evaluateCondition(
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
}
