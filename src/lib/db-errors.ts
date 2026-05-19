export function getDbErrorMessage(error: unknown): string {
  if (error && typeof error === 'object' && 'code' in error) {
    const code = (error as { code?: string }).code
    if (code === 'ER_ACCESS_DENIED_ERROR') {
      return 'Access denied. Check DB_USER and DB_PASSWORD in .env.local.'
    }
    if (code === 'ETIMEDOUT' || code === 'ECONNREFUSED' || code === 'ENOTFOUND') {
      return 'Database connection failed. Check MySQL is running and .env.local settings.'
    }
  }
  return 'Internal server error'
}
