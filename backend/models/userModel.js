function updateProfile(id, fullName, email) {
  const stmt = db.prepare(`
    UPDATE users
    SET full_name = ?, email = ?
    WHERE id = ?
  `);

  return stmt.run(fullName, email, id);
}