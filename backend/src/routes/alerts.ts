import type {
  CreateAlertRequest,
  UpdateAlertRequest,
} from "@weather-alert/shared";
import { Router } from "express";
import { body, param } from "express-validator";
import { getUserId } from "../middleware/auth";
import { validate } from "../middleware/validation";
import { alertService } from "../services/alertService";

const router = Router();

// Apply auth middleware to all routes
router.use(getUserId);

/**
 * GET /api/alerts
 * Get all alerts for the user
 */
router.get("/", async (req, res, next) => {
  try {
    const userId = (req as any).userId;
    const alerts = await alertService.getAlerts(userId);
    res.json({ alerts });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/alerts
 * Create a new alert
 */
router.post(
  "/",
  [
    body("name").isString().notEmpty(),
    body("location").isObject(),
    body("location.latitude").isFloat({ min: -90, max: 90 }),
    body("location.longitude").isFloat({ min: -180, max: 180 }),
    body("condition").isIn([
      "temperature",
      "windSpeed",
      "humidity",
      "precipitation",
      "temperatureApparent",
    ]),
    body("operator").isIn(["greater_than", "less_than", "equals"]),
    body("threshold").isNumeric(),
  ],
  validate,
  async (req, res, next) => {
    try {
      const userId = (req as any).userId;
      const data: CreateAlertRequest = req.body;
      const alert = await alertService.createAlert(userId, data);
      res.status(201).json({ alert });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * GET /api/alerts/:id
 * Get a specific alert
 */
router.get("/:id", param("id").isUUID(), validate, async (req, res, next) => {
  try {
    const userId = (req as any).userId;
    const alert = await alertService.getAlert(req.params.id, userId);
    if (!alert) {
      return res.status(404).json({ error: "Alert not found" });
    }
    res.json({ alert });
  } catch (error) {
    next(error);
  }
});

/**
 * PUT /api/alerts/:id
 * Update an alert
 */
router.put(
  "/:id",
  [
    param("id").isUUID(),
    body("name").optional().isString(),
    body("location").optional().isObject(),
    body("condition")
      .optional()
      .isIn([
        "temperature",
        "windSpeed",
        "humidity",
        "precipitation",
        "temperatureApparent",
      ]),
    body("operator").optional().isIn(["greater_than", "less_than", "equals"]),
    body("threshold").optional().isNumeric(),
  ],
  validate,
  async (req, res, next) => {
    try {
      const userId = (req as any).userId;
      const data: UpdateAlertRequest = req.body;
      const alert = await alertService.updateAlert(req.params.id, userId, data);
      res.json({ alert });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * DELETE /api/alerts/:id
 * Delete an alert
 */
router.delete(
  "/:id",
  param("id").isUUID(),
  validate,
  async (req, res, next) => {
    try {
      const userId = (req as any).userId;
      await alertService.deleteAlert(req.params.id, userId);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
);

/**
 * GET /api/alerts/:id/forecast
 * Get alert with 3-day forecast analysis
 */
router.get(
  "/:id/forecast",
  param("id").isUUID(),
  validate,
  async (req, res, next) => {
    try {
      const userId = (req as any).userId;
      const alert = await alertService.getAlertWithForecast(
        req.params.id,
        userId
      );
      if (!alert) {
        return res.status(404).json({ error: "Alert not found" });
      }
      res.json({ alert });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * GET /api/alerts/:id/history
 * Get alert trigger history
 */
router.get(
  "/:id/history",
  param("id").isUUID(),
  validate,
  async (req, res, next) => {
    try {
      const userId = (req as any).userId;
      const history = await alertService.getAlertHistory(req.params.id, userId);
      res.json({ history });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * POST /api/alerts/:id/evaluate
 * Manually trigger alert evaluation
 */
router.post(
  "/:id/evaluate",
  param("id").isUUID(),
  validate,
  async (req, res, next) => {
    try {
      const userId = (req as any).userId;
      await alertService.evaluateAlert(req.params.id);
      const alert = await alertService.getAlert(req.params.id, userId);
      res.json({ alert });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
