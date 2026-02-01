/**
 * XP System Constants
 */

// XP values for different actions
export const XP_VALUES = {
  CHECKIN_BASE: 25,
  NEW_SUBJECT: 15,
  NEW_BUILDING: 10,
  STREAK_BONUS_PER_DAY: 5,
  STREAK_BONUS_MAX_DAYS: 7,
} as const;

// Level definitions
export interface Level {
  level: number;
  name: string;
  minXP: number;
}

export const LEVELS: Level[] = [
  { level: 1, name: "Curious", minXP: 0 },
  { level: 2, name: "Interested", minXP: 75 },
  { level: 3, name: "Engaged", minXP: 150 },
  { level: 4, name: "Adventurous", minXP: 250 },
  { level: 5, name: "Explorer", minXP: 350 },
  { level: 6, name: "Discoverer", minXP: 475 },
  { level: 7, name: "Seeker", minXP: 600 },
  { level: 8, name: "Scholar", minXP: 750 },
  { level: 9, name: "Sage", minXP: 900 },
  { level: 10, name: "Wanderer", minXP: 1100 },
  { level: 15, name: "Pathfinder", minXP: 1500 },
  { level: 20, name: "Academic Tourist", minXP: 2000 },
  { level: 25, name: "Campus Legend", minXP: 3000 },
  { level: 30, name: "Knowledge Seeker", minXP: 4500 },
  { level: 50, name: "Lecture Master", minXP: 10000 },
];

/**
 * Get the current level info based on XP
 */
export function getLevelInfo(xp: number): Level {
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (xp >= LEVELS[i].minXP) {
      return LEVELS[i];
    }
  }
  return LEVELS[0];
}

/**
 * Get the next level info (or null if at max)
 */
export function getNextLevel(xp: number): Level | null {
  const currentLevel = getLevelInfo(xp);
  const currentIndex = LEVELS.findIndex((l) => l.level === currentLevel.level);
  if (currentIndex < LEVELS.length - 1) {
    return LEVELS[currentIndex + 1];
  }
  return null;
}

/**
 * Calculate progress percentage to next level
 */
export function getLevelProgress(xp: number): number {
  const current = getLevelInfo(xp);
  const next = getNextLevel(xp);

  if (!next) return 100;

  const xpIntoLevel = xp - current.minXP;
  const xpNeeded = next.minXP - current.minXP;

  return Math.min(100, Math.round((xpIntoLevel / xpNeeded) * 100));
}

/**
 * Calculate XP needed for next level
 */
export function getXPToNextLevel(xp: number): number {
  const next = getNextLevel(xp);
  if (!next) return 0;
  return next.minXP - xp;
}
