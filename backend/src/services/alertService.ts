import { PrismaClient } from "@prisma/client";
import type {
  Alert,
  AlertOperator,
  AlertWithForecast,
  AlertWithStatus,
  CreateAlertRequest,
  ForecastTrigger,
  Location,
  UpdateAlertRequest,
  WeatherCondition,
} from "@weather-alert/shared";
import {
  evaluateCondition,
  formatAlert,
  formatAlertWithStatus,
  getWeatherValue,
} from "../utils/alertHelpers";
import { weatherService } from "./weatherService";

const prisma = new PrismaClient();

export class AlertService {
  async createAlert(userId: string, data: CreateAlertRequest): Promise<Alert> {
    const alert = await prisma.alert.create({
      data: {
        userId,
        name: data.name,
        location: JSON.stringify(data.location),
        condition: data.condition,
        operator: data.operator,
        threshold: data.threshold,
      },
    });

    return formatAlert(alert);
  }

  async getAlerts(userId: string): Promise<AlertWithStatus[]> {
    const alerts = await prisma.alert.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      include: {
        history: {
          orderBy: { triggeredAt: "desc" },
          take: 1,
        },
      },
    });

    return alerts.map((alert) => {
      const formatted = formatAlertWithStatus(alert);
      // Add lastTriggeredAt from most recent history entry
      return {
        ...formatted,
        lastTriggeredAt: alert.history[0]?.triggeredAt,
      };
    });
  }

  async getAlert(
    alertId: string,
    userId: string
  ): Promise<AlertWithStatus | null> {
    const alert = await prisma.alert.findFirst({
      where: { id: alertId, userId },
    });

    if (!alert) return null;
    return formatAlertWithStatus(alert);
  }

  async updateAlert(
    alertId: string,
    userId: string,
    data: UpdateAlertRequest
  ): Promise<Alert> {
    const alert = await prisma.alert.update({
      where: { id: alertId, userId },
      data: {
        ...(data.name && { name: data.name }),
        ...(data.location && { location: JSON.stringify(data.location) }),
        ...(data.condition && { condition: data.condition }),
        ...(data.operator && { operator: data.operator }),
        ...(data.threshold !== undefined && { threshold: data.threshold }),
      },
    });

    return formatAlert(alert);
  }

  async deleteAlert(alertId: string, userId: string): Promise<void> {
    await prisma.alert.delete({
      where: { id: alertId, userId },
    });
  }

  async getAlertWithForecast(
    alertId: string,
    userId: string
  ): Promise<AlertWithForecast | null> {
    const alert = await prisma.alert.findFirst({
      where: { id: alertId, userId },
      include: {
        history: {
          orderBy: { triggeredAt: "desc" },
          take: 1,
        },
      },
    });

    if (!alert) return null;

    const location = JSON.parse(alert.location) as Location;
    const forecast = await weatherService.getForecast(location);

    const forecastTriggers: ForecastTrigger[] = forecast.map((weather) => {
      const value = getWeatherValue(
        weather,
        alert.condition as WeatherCondition
      );
      const willTrigger = evaluateCondition(
        value,
        alert.operator as AlertOperator,
        alert.threshold
      );

      return {
        time: weather.time,
        value,
        willTrigger,
      };
    });

    return {
      ...formatAlertWithStatus(alert),
      lastTriggeredAt: alert.history[0]?.triggeredAt,
      forecast: forecastTriggers,
    };
  }

  async evaluateAllAlerts(): Promise<void> {
    const alerts = await prisma.alert.findMany();

    for (const alert of alerts) {
      try {
        await this.evaluateAlert(alert.id);
      } catch (error) {
        console.error(`Error evaluating alert ${alert.id}:`, error);
      }
    }
  }

  async evaluateAlert(alertId: string): Promise<void> {
    const alert = await prisma.alert.findUnique({
      where: { id: alertId },
    });

    if (!alert) return;

    const location = JSON.parse(alert.location) as Location;
    const weather = await weatherService.getCurrentWeather(location);
    const value = getWeatherValue(weather, alert.condition as WeatherCondition);
    const isTriggered = evaluateCondition(
      value,
      alert.operator as AlertOperator,
      alert.threshold
    );

    const newStatus = isTriggered ? "triggered" : "not_triggered";
    const previousStatus = alert.currentStatus;

    await prisma.alert.update({
      where: { id: alertId },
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
          alertId,
          value,
          condition: alert.condition,
          threshold: alert.threshold,
        },
      });
    }
  }

  async getAlertHistory(alertId: string, userId: string) {
    // Verify alert belongs to user
    const alert = await prisma.alert.findFirst({
      where: { id: alertId, userId },
    });

    if (!alert) return [];

    return prisma.alertHistory.findMany({
      where: { alertId },
      orderBy: { triggeredAt: "desc" },
      take: 50,
    });
  }
}

export const alertService = new AlertService();
