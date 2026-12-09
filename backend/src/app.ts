import fs from "fs";
import path from "path";
import cors from "cors";
import express from "express";
import { env } from "./config/env";
import { initializeDatabase } from "./config/initDb";
import { errorHandler, notFoundHandler } from "./middlewares/errorMiddleware";
import apiRoutes from "./routes";

const app = express();

app.use(
  cors({
    origin: [env.frontendUrl, "http://localhost:5173", "http://127.0.0.1:5173"],
    credentials: true,
  })
);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// Static uploads & assets folders (e.g. QR image at /assets/img/image.png)
app.use("/uploads", express.static(path.resolve(process.cwd(), "uploads")));
const assetsDir = fs.existsSync(path.resolve(process.cwd(), "src/assets"))
  ? path.resolve(process.cwd(), "src/assets")
  : path.resolve(__dirname, "assets");
app.use("/assets", express.static(assetsDir));

app.get("/", (_req, res) => {
  res.json({
    success: true,
    message: "Welcome to FASHORA E-Commerce REST API",
    version: "2.0.0",
  });
});

app.get("/api/health", (_req, res) => {
  res.json({
    success: true,
    status: "healthy",
    timestamp: new Date().toISOString(),
  });
});

// Ensure database & demo accounts are initialized on first API request if MySQL started after backend
app.use("/api", async (_req, _res, next) => {
  await initializeDatabase();
  next();
});

app.use("/api", apiRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
