import { getMigrations } from "better-auth/db/migration";
import { setup } from "./fieldnotes-db.js";

if (process.env.VERCEL_ENV === "production") {
  const { database, auth } = setup();
  try {
    const plan = await getMigrations(auth.options);
    await plan.runMigrations();
    await database.query(`CREATE TABLE IF NOT EXISTS study_backup (
      user_id text PRIMARY KEY REFERENCES "user"(id) ON DELETE CASCADE,
      snapshot jsonb NOT NULL, revision integer NOT NULL CHECK (revision > 0),
      saved_at timestamptz NOT NULL DEFAULT now()
    )`);
  } finally { await database.end(); }
}
