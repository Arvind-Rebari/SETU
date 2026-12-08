
const db = require("../config/database");

function countAdmins() {
  return db.prepare(`
    SELECT COUNT(*) AS total
    FROM users
    WHERE role = 'admin'
  `).get().total;
}

function findByEmail(email) {
  return db.prepare(`
    SELECT *
    FROM users
    WHERE email = ?
  `).get(email);
}

function findById(id) {
  return db.prepare(`
    SELECT
      id, full_name, email, role, clinic_id, is_active, created_at
    FROM users
    WHERE id = ?
  `).get(id);
}

function createUser({ fullName, email, passwordHash, role, clinicId }) {
  const result = db.prepare(`
    INSERT INTO users (
      full_name, email, password_hash, role, clinic_id
    )
    VALUES (?, ?, ?, ?, ?)
  `).run(fullName, email, passwordHash, role, clinicId);

  return findById(result.lastInsertRowid);
}

function clinicExists(clinicId) {
  return Boolean(
    db.prepare("SELECT id FROM clinics WHERE id = ?").get(clinicId)
  );
}

module.exports = {
  countAdmins,
  findByEmail,
  findById,
  createUser,
  clinicExists
};
