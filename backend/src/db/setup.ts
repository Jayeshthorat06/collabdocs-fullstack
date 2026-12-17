import fs from "node:fs";
import path from "node:path";
import { pool } from "./pool";

async function main() {
  const sql = fs.readFileSync(path.join(__dirname, "schema.sql"), "utf8");
  await pool.query(sql);
  console.log("Database schema is ready.");
  await pool.end();
}
main().catch(async (error) => {
  console.error("Database setup failed:", error);
  await pool.end();
  process.exit(1);
});
