const SUB_MILLISECOND_THRESHOLD_MS = 1;
const MS_PER_SECOND = 1000;
const SECONDS_PER_MINUTE = 60;
const MINUTES_PER_HOUR = 60;
const MS_PER_MINUTE = MS_PER_SECOND * SECONDS_PER_MINUTE;
const SECONDS_PER_HOUR = SECONDS_PER_MINUTE * MINUTES_PER_HOUR;
const SECONDS_DECIMAL_PLACES = 2;
const SECONDS_PRECISION_SCALE = 10 ** SECONDS_DECIMAL_PLACES;
const MAX_DISPLAYED_SECONDS_SCALED = SECONDS_PER_MINUTE * SECONDS_PRECISION_SCALE;

/**
 * Formats a duration in milliseconds into a human-readable string.
 *
 * - Non-finite or non-positive values -> `'0ms'`
 * - Under 1ms -> `'<1ms'`
 * - Under 1s -> rounded milliseconds (e.g. `'452ms'`; rounds up to `'1.00s'` at 999.5ms+)
 * - Under 1m -> seconds to 2 decimal places (e.g. `'2.35s'`; rounds up to `'1m'` at 59995ms+)
 * - 1m and above -> space-separated non-zero `h`, `m`, `s` parts (e.g. `'1m 23s'`, `'1h 5s'`)
 */
export function formatDuration(durationMs: number): string {
  if (!Number.isFinite(durationMs) || durationMs <= 0) {
    return '0ms';
  }

  if (durationMs < SUB_MILLISECOND_THRESHOLD_MS) {
    return '<1ms';
  }

  if (durationMs < MS_PER_SECOND) {
    const roundedMs = Math.round(durationMs);
    if (roundedMs < MS_PER_SECOND) {
      return `${roundedMs}ms`;
    }
  }

  if (durationMs < MS_PER_MINUTE) {
    const seconds = durationMs / MS_PER_SECOND;
    if (Math.round(seconds * SECONDS_PRECISION_SCALE) < MAX_DISPLAYED_SECONDS_SCALED) {
      return `${seconds.toFixed(SECONDS_DECIMAL_PLACES)}s`;
    }
  }

  const totalSeconds = Math.round(durationMs / MS_PER_SECOND);
  const hours = Math.floor(totalSeconds / SECONDS_PER_HOUR);
  const minutes = Math.floor((totalSeconds % SECONDS_PER_HOUR) / SECONDS_PER_MINUTE);
  const seconds = totalSeconds % SECONDS_PER_MINUTE;

  const parts: string[] = [];
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0) parts.push(`${minutes}m`);
  if (seconds > 0) parts.push(`${seconds}s`);

  return parts.join(' ');
}
