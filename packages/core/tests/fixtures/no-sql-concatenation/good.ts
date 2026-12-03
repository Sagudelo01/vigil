export function findUser(
  id: string,
  db: { query: (sql: string, params: unknown[]) => unknown },
): unknown {
  const greeting = 'Hello ' + id;
  return db.query('SELECT * FROM users WHERE id = ?', [id]) ?? greeting;
}
