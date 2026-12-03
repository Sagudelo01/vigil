export function findUser(id: string, db: { query: (sql: string) => unknown }): unknown {
  const byConcat = 'SELECT * FROM users WHERE id = ' + id;
  const byTemplate = `DELETE FROM sessions WHERE user = ${id}`;
  db.query(byTemplate);
  return db.query(byConcat);
}
