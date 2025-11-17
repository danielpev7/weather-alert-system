import { Router } from 'express';
import { query, validationResult } from 'express-validator';
import { weatherService } from '../services/weatherService';
import type { Location } from '@weather-alert/shared';

const router = Router();

const validate = (req: any, res: any, next: any) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

/**
 * GET /api/weather/current
 * Get current weather for a location
 */
router.get(
  '/current',
  [
    query('latitude').isFloat({ min: -90, max: 90 }),
    query('longitude').isFloat({ min: -180, max: 180 }),
    query('name').optional().isString()
  ],
  validate,
  async (req, res, next) => {
    try {
      const location: Location = {
        latitude: parseFloat(req.query.latitude as string),
        longitude: parseFloat(req.query.longitude as string),
        name: req.query.name as string | undefined
      };

      const weather = await weatherService.getCurrentWeather(location);

      res.json({
        location,
        weather
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * GET /api/weather/forecast
 * Get 3-day forecast for a location
 */
router.get(
  '/forecast',
  [
    query('latitude').isFloat({ min: -90, max: 90 }),
    query('longitude').isFloat({ min: -180, max: 180 }),
    query('name').optional().isString()
  ],
  validate,
  async (req, res, next) => {
    try {
      const location: Location = {
        latitude: parseFloat(req.query.latitude as string),
        longitude: parseFloat(req.query.longitude as string),
        name: req.query.name as string | undefined
      };

      const forecast = await weatherService.getForecast(location);

      res.json({
        location,
        forecast
      });
    } catch (error) {
      next(error);
    }
  }
);

export default router;

