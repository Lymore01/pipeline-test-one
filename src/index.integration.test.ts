import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { after, before, test } from "node:test";
import type { AddressInfo } from "node:net";
import pg from "pg";
import { createApp } from "./index.js";

const { Pool } = pg;

const pool = new Pool({
  connectionString:
    process.env.DATABASE_URL ??
    "postgres://ci_user:ci_pass@localhost:5434/app_test",
});

let server: ReturnType<ReturnType<typeof createApp>["listen"]>;
let baseUrl: string;

before(async () => {
  await pool.query("DROP TABLE IF EXISTS students;");
  const migration = await readFile(new URL("../migration.sql", import.meta.url), "utf8");
  await pool.query(migration);

  server = createApp(pool).listen(0);
  await new Promise<void>((resolve) => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

after(async () => {
  if (server) {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
  await pool.end();
});

test("health endpoint responds successfully", async () => {
  const response = await fetch(`${baseUrl}/api/health`);

  assert.equal(response.status, 200);
  assert.equal(await response.text(), "Your Server Is Healthy");
});

test("students endpoint reads seeded data from PostgreSQL", async () => {
  const response = await fetch(`${baseUrl}/api/students`);
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.equal(body.message, "Data fetched successfully");
  assert.deepEqual(
    body.data.map((student: { first_name: string; last_name: string }) =>
      `${student.first_name} ${student.last_name}`
    ),
    ["Jane Maina", "Brian Too"],
  );
});
