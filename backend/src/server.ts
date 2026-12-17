import dotenv from "dotenv";
dotenv.config();
import { app } from "./app";
import { pool } from "./db/pool";

const port = Number(process.env.PORT || 4000);
const server = app.listen(port, () => console.log(`CollabDocs API listening on ${port}`));
async function shutdown() {
  server.close(async () => { await pool.end(); process.exit(0); });
}
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
