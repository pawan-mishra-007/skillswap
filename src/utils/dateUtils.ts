export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Invalid date';
  return date.toLocaleString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatDateShort(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Invalid date';
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatTimeOnly(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Invalid time';
  return date.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatRelativeTime(iso: string, nowMs: number = Date.now()): string {
  const targetMs = new Date(iso).getTime();
  if (Number.isNaN(targetMs)) return '';
  const diffMs = targetMs - nowMs;
  const absMs = Math.abs(diffMs);
  const mins = Math.round(absMs / 60_000);

  let span = '';
  if (mins < 1) {
    span = 'less than a minute';
  } else if (mins < 60) {
    span = `${mins}m`;
  } else {
    const hours = Math.floor(mins / 60);
    const remMins = mins % 60;
    if (hours < 24) {
      span = remMins > 0 ? `${hours}h ${remMins}m` : `${hours}h`;
    } else {
      const days = Math.floor(hours / 24);
      const remHours = hours % 24;
      span = remHours > 0 ? `${days}d ${remHours}h` : `${days}d`;
    }
  }

  return diffMs >= 0 ? `Starts in ${span}` : `Started ${span} ago`;
}

export function isFutureTimestamp(iso: string, nowMs: number = Date.now()): boolean {
  const ms = new Date(iso).getTime();
  return !Number.isNaN(ms) && ms > nowMs;
}

export function sessionsOverlap(
  startA: string,
  durationAMin: number,
  startB: string,
  durationBMin: number,
): boolean {
  const a0 = new Date(startA).getTime();
  const a1 = a0 + durationAMin * 60_000;
  const b0 = new Date(startB).getTime();
  const b1 = b0 + durationBMin * 60_000;
  return a0 < b1 && b0 < a1;
}

export function toLocalDateTimeInputValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}
