export function generateId(prefix: string): string {
  const timestampPart = Date.now().toString(36).toUpperCase();
  const randomPart = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `${prefix}-${timestampPart}-${randomPart}`;
}
