import bcrypt from "bcryptjs";
import { pool } from "./pool";

async function main() {
  const passwordHash = await bcrypt.hash("DemoPass123!", 12);
  const alex = await pool.query(
    `INSERT INTO users(name,email,password_hash) VALUES($1,$2,$3)
     ON CONFLICT(email) DO UPDATE SET name=EXCLUDED.name RETURNING id`,
    ["Alex Morgan", "alex@collabdocs.demo", passwordHash]
  );
  await pool.query(
    `INSERT INTO users(name,email,password_hash) VALUES($1,$2,$3)
     ON CONFLICT(email) DO UPDATE SET name=EXCLUDED.name`,
    ["Sam Taylor", "sam@collabdocs.demo", passwordHash]
  );
  const doc = await pool.query(
    `INSERT INTO documents(title,content,owner_id)
     SELECT 'Welcome to CollabDocs',
       '{"type":"doc","content":[{"type":"heading","attrs":{"level":1},"content":[{"type":"text","text":"Welcome to CollabDocs"}]},{"type":"paragraph","content":[{"type":"text","text":"This is your collaborative workspace. Create a document, format your ideas, and share it with a teammate."}]}]}'::jsonb,
       $1
     WHERE NOT EXISTS (SELECT 1 FROM documents WHERE owner_id=$1 AND title='Welcome to CollabDocs')
     RETURNING id`,
    [alex.rows[0].id]
  );
  console.log("Seed complete. Demo users: alex@collabdocs.demo and sam@collabdocs.demo");
  await pool.end();
}
main().catch(async (error) => {
  console.error(error);
  await pool.end();
  process.exit(1);
});
