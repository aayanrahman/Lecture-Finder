import { format, addMinutes as dfAddMinutes } from "date-fns";
import { toZonedTime } from "date-fns-tz";

const WATERLOO_TIMEZONE = "America/Toronto";

/**
 * Get current time in Eastern Time (Waterloo timezone)
 */
export function getCurrentTimeET(): Date {
  return toZonedTime(new Date(), WATERLOO_TIMEZONE);
}

/**
 * Get the day pattern code for a given date
 * Returns: M, T, W, Th, F, or null for weekend
 */
export function getDayPattern(date: Date): string | null {
  const dayOfWeek = date.getDay();
  const patterns: Record<number, string> = {
    1: "M",
    2: "T",
    3: "W",
    4: "Th",
    5: "F",
  };
  return patterns[dayOfWeek] || null;
}

/**
 * Get the ISO day of week (1=Monday, 7=Sunday)
 */
export function getISODayOfWeek(date: Date): number {
  const day = date.getDay();
  return day === 0 ? 7 : day;
}

/**
 * Add minutes to a date
 */
export function addMinutes(date: Date, minutes: number): Date {
  return dfAddMinutes(date, minutes);
}

/**
 * Format time for display (e.g., "2:30 PM")
 */
export function formatTime(timeStr: string): string {
  const [hours, minutes] = timeStr.split(":");
  const h = parseInt(hours);
  const ampm = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 || 12;
  return `${h12}:${minutes} ${ampm}`;
}

/**
 * Format time range (e.g., "2:30 - 3:20 PM")
 */
export function formatTimeRange(startTime: string, endTime: string): string {
  const [startH, startM] = startTime.split(":");
  const [endH, endM] = endTime.split(":");

  const startHour = parseInt(startH);
  const endHour = parseInt(endH);

  const startAmpm = startHour >= 12 ? "PM" : "AM";
  const endAmpm = endHour >= 12 ? "PM" : "AM";

  const start12 = startHour % 12 || 12;
  const end12 = endHour % 12 || 12;

  // Only show AM/PM once if they're the same
  if (startAmpm === endAmpm) {
    return `${start12}:${startM} - ${end12}:${endM} ${endAmpm}`;
  }

  return `${start12}:${startM} ${startAmpm} - ${end12}:${endM} ${endAmpm}`;
}

/**
 * Get the start of the current week (Monday)
 */
export function getWeekStart(date: Date = new Date()): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

/**
 * Format date for API (YYYY-MM-DD)
 */
export function formatDateForAPI(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

/**
 * Parse time string to today's date
 */
export function timeToToday(timeStr: string): Date {
  const [hours, minutes, seconds] = timeStr.split(":").map(Number);
  const now = getCurrentTimeET();
  now.setHours(hours, minutes, seconds || 0, 0);
  return now;
}

/**
 * Calculate minutes between now and a time
 */
export function minutesUntil(timeStr: string): number {
  const now = getCurrentTimeET();
  const target = timeToToday(timeStr);
  return Math.floor((target.getTime() - now.getTime()) / 60000);
}

/**
 * Calculate minutes remaining until end time
 */
export function minutesRemaining(endTimeStr: string): number {
  return minutesUntil(endTimeStr);
}
