
const db = require("../config/database");

try {
  db.transaction(() => {
    db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,

        full_name TEXT NOT NULL,

        email TEXT NOT NULL COLLATE NOCASE UNIQUE,

        password_hash TEXT NOT NULL,

        role TEXT NOT NULL DEFAULT 'doctor'
          CHECK (role IN ('admin', 'doctor', 'staff')),

        clinic_id INTEGER NOT NULL,

        is_active INTEGER NOT NULL DEFAULT 1
          CHECK (is_active IN (0, 1)),

        created_at TEXT DEFAULT CURRENT_TIMESTAMP,

        FOREIGN KEY (clinic_id)
          REFERENCES clinics(id)
      );
    `);

    db.exec(`
      CREATE INDEX IF NOT EXISTS idx_users_clinic_id
      ON users(clinic_id);
    `);
  })();

  console.log("SETU USER MIGRATION SUCCESS");
  console.log("Users table created successfully.");
  console.log("Existing clinic and patient data preserved.");

} catch (error) {
  console.error("USER MIGRATION FAILED:", error.message);
  process.exitCode = 1;

} finally {
  db.close();
}
