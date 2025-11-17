import dotenv from "dotenv";
dotenv.config();

import cors from "cors";
import express from "express";
import alertsRouter from "./routes/alerts";
import weatherRouter from "./routes/weather";

const app = express();
const PORT = process.env.PORT || 8000;

app.use(cors());
app.use(express.json());

// Routes
app.use("/api/weather", weatherRouter);
app.use("/api/alerts", alertsRouter);

app.get("/health", (req, res) => {
  res.json({ status: "healthy", timestamp: new Date().toISOString() });
});

app.use(
  (
    err: any,
    req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ) => {
    console.error(err.stack);
    res.status(err.statusCode || 500).json({
      error: err.name || "InternalServerError",
      message: err.message || "Something went wrong",
      statusCode: err.statusCode || 500,
    });
  }
);

app.listen(PORT, () => {
  console.log(`✅ Backend API running on port ${PORT}`);
  console.log(`📍 Health check: http://localhost:${PORT}/health`);
});
