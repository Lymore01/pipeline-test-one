import express from "express";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const { Pool } = pg;

const PORT = 4000;

export function createApp(pool: pg.Pool) {
  const app = express();

  app.use(express.json());

  app.get("/api/students", async (_req, res) => {
    const dbClient = await pool.connect();
    try {
      const data = (await dbClient.query("SELECT * FROM students;")).rows;
      res.status(200).json({
        message: "Data fetched successfully",
        data,
      });
    } finally {
      dbClient.release();
    }
  });

  app.get("/api/health", (_req, res) => {
    res.status(200).send("Your Server Is Healthy");
  });

  return app;
}

const isMainModule =
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMainModule) {
  const pool = new Pool({
    connectionString:
      process.env.DATABASE_URL ??
      "postgres://postgres:postgres@localhost:5433/pipeline-test-one",
  });
  const app = createApp(pool);

  app.listen(PORT, () => {
    console.log(`Server listening on port: ${PORT}`);
  });
}
