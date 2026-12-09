import "dotenv/config";
import app from "./app";
import db from "./config/database";
import { env } from "./config/env";
import { initializeDatabase } from "./config/initDb";

const startServer = async () => {
  const initialized = await initializeDatabase();
  if (initialized) {
    try {
      const connection = await db.getConnection();
      console.log("MySQL Database Connected & Ready!");
      connection.release();
    } catch (error) {
      console.warn(
        "Warning: MySQL connection failed:",
        error instanceof Error ? error.message : error
      );
    }
  }

  app.listen(env.port, () => {
    console.log("========================================");
    console.log("  FASHORA BACKEND RUNNING");
    console.log(`  Server   : http://localhost:${env.port}`);
    console.log(`  API Base : http://localhost:${env.port}/api`);
    console.log(`  Health   : http://localhost:${env.port}/api/health`);
    console.log("========================================");
  });
};

startServer();
