import { spawnSync } from "node:child_process";
import { existsSync, rmSync } from "node:fs";

import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import pg from "pg";
import type { TestProject } from "vitest/node";

import { seedTestData } from "./fixtures";

// The tests run their own Postgres server from this folder, separate from the
// development database in db-data/. It is created for each run and deleted
// afterwards.
const DATA_DIR = "test-db-data";

function run(command: string, args: string[]) {
  const result = spawnSync(command, args, {
    encoding: "utf8",
    windowsHide: true,
  });
  if (result.error) {
    throw new Error(
      `Could not run "${command}". Is PostgreSQL installed and on your PATH? See the backend README.`,
      { cause: result.error },
    );
  }
  if (result.status !== 0) {
    throw new Error(`"${command} ${args.join(" ")}" failed:\n${result.stderr}`);
  }
}

// Runs once before all API tests: starts the test Postgres server, creates the
// test database, runs our migrations and inserts the test data. The returned
// function stops the server and deletes its folder after the tests.
export async function setup(project: TestProject) {
  // The test database from vitest.config.ts
  const databaseUrl = project.config.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL must be set in vitest.config.ts.");
  }
  const url = new URL(databaseUrl);
  const databaseName = url.pathname.slice(1);

  // This deletes the database, so refuse to touch anything but a test database.
  if (!databaseName.endsWith("_test")) {
    throw new Error(
      `Refusing to reset "${databaseName}": the test database name must end with "_test".`,
    );
  }

  if (!existsSync(DATA_DIR)) {
    run("initdb", [
      "-D",
      DATA_DIR,
      "-U",
      "postgres",
      "-E",
      "UTF8",
      "--auth=trust",
    ]);
  }

  // A run that was stopped early may have left the folder and server behind.
  const isRunning =
    spawnSync("pg_ctl", ["-D", DATA_DIR, "status"], { windowsHide: true })
      .status === 0;
  if (!isRunning) {
    run("pg_ctl", [
      "-D",
      DATA_DIR,
      "-l",
      `${DATA_DIR}/test-db-data.log`,
      "-w",
      "-o",
      `-p ${url.port} -c listen_addresses=127.0.0.1`,
      "start",
    ]);
  }

  // Drop and create the test database from the default "postgres" database.
  const adminUrl = new URL(url);
  adminUrl.pathname = "/postgres";
  const admin = new pg.Client({ connectionString: adminUrl.toString() });
  await admin.connect();
  await admin.query(`DROP DATABASE IF EXISTS "${databaseName}" WITH (FORCE)`);
  await admin.query(`CREATE DATABASE "${databaseName}"`);
  await admin.end();

  const db = drizzle(databaseUrl);
  await migrate(db, { migrationsFolder: "./drizzle" });
  await seedTestData(db);
  await db.$client.end();

  return () => {
    run("pg_ctl", ["-D", DATA_DIR, "-w", "stop"]);
    rmSync(DATA_DIR, { recursive: true, force: true });
  };
}
