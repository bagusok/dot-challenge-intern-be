export function getDatabaseUrl(databaseUrl = process.env.DATABASE_URL): string {
  return databaseUrl || 'file:./dev.db';
}
