/**
 * Badge System Definitions
 */

export interface BadgeDefinition {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: "checkin" | "streak" | "exploration" | "special";
}

export const BADGES: Record<string, BadgeDefinition> = {
  // Check-in milestones
  first_checkin: {
    id: "first_checkin",
    name: "First Steps",
    description: "Attended your first lecture",
    icon: "footprints",
    category: "checkin",
  },
  checkins_5: {
    id: "checkins_5",
    name: "Regular Visitor",
    description: "Attended 5 lectures",
    icon: "calendar-check",
    category: "checkin",
  },
  checkins_10: {
    id: "checkins_10",
    name: "Dedicated Learner",
    description: "Attended 10 lectures",
    icon: "book-open",
    category: "checkin",
  },
  checkins_25: {
    id: "checkins_25",
    name: "Knowledge Seeker",
    description: "Attended 25 lectures",
    icon: "graduation-cap",
    category: "checkin",
  },
  checkins_50: {
    id: "checkins_50",
    name: "Lecture Enthusiast",
    description: "Attended 50 lectures",
    icon: "trophy",
    category: "checkin",
  },
  checkins_100: {
    id: "checkins_100",
    name: "Century Scholar",
    description: "Attended 100 lectures",
    icon: "crown",
    category: "checkin",
  },

  // Streak badges
  streak_3: {
    id: "streak_3",
    name: "Getting Started",
    description: "Maintained a 3-day streak",
    icon: "flame",
    category: "streak",
  },
  streak_7: {
    id: "streak_7",
    name: "Week Warrior",
    description: "Maintained a 7-day streak",
    icon: "fire",
    category: "streak",
  },
  streak_14: {
    id: "streak_14",
    name: "Fortnight Force",
    description: "Maintained a 14-day streak",
    icon: "zap",
    category: "streak",
  },
  streak_30: {
    id: "streak_30",
    name: "Monthly Master",
    description: "Maintained a 30-day streak",
    icon: "star",
    category: "streak",
  },

  // Exploration badges
  subjects_3: {
    id: "subjects_3",
    name: "Curious Mind",
    description: "Explored 3 different subjects",
    icon: "compass",
    category: "exploration",
  },
  subjects_5: {
    id: "subjects_5",
    name: "Cross-disciplinary",
    description: "Explored 5 different subjects",
    icon: "globe",
    category: "exploration",
  },
  subjects_10: {
    id: "subjects_10",
    name: "Renaissance Student",
    description: "Explored 10 different subjects",
    icon: "sparkles",
    category: "exploration",
  },
  buildings_3: {
    id: "buildings_3",
    name: "Campus Walker",
    description: "Visited 3 different buildings",
    icon: "building",
    category: "exploration",
  },
  buildings_5: {
    id: "buildings_5",
    name: "Campus Explorer",
    description: "Visited 5 different buildings",
    icon: "map",
    category: "exploration",
  },
  buildings_10: {
    id: "buildings_10",
    name: "Campus Master",
    description: "Visited 10 different buildings",
    icon: "map-pin",
    category: "exploration",
  },

  // Special badges
  early_bird: {
    id: "early_bird",
    name: "Early Bird",
    description: "Attended a class before 9 AM",
    icon: "sunrise",
    category: "special",
  },
  night_owl: {
    id: "night_owl",
    name: "Night Owl",
    description: "Attended a class after 6 PM",
    icon: "moon",
    category: "special",
  },
  surprise_seeker: {
    id: "surprise_seeker",
    name: "Surprise Seeker",
    description: 'Used "Surprise Me" 10 times',
    icon: "shuffle",
    category: "special",
  },
  weekly_champion: {
    id: "weekly_champion",
    name: "Weekly Champion",
    description: "Completed all weekly targets",
    icon: "target",
    category: "special",
  },
};

/**
 * Get a badge definition by ID
 */
export function getBadge(badgeId: string): BadgeDefinition | null {
  return BADGES[badgeId] || null;
}

/**
 * Get all badges in a category
 */
export function getBadgesByCategory(
  category: BadgeDefinition["category"]
): BadgeDefinition[] {
  return Object.values(BADGES).filter((badge) => badge.category === category);
}
