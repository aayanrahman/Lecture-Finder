/**
 * Location normalization utilities for UW building codes
 */

// Known building prefixes to remove
const LOCATION_PREFIXES = ["UW U ", "UW ", "UWAT "];

// Known online indicators
const ONLINE_INDICATORS = ["ONLINE", "REMOTE", "VIRTUAL", "TBA"];

export interface ParsedLocation {
  normalized: string | null;
  building: string | null;
  room: string | null;
  isOnline: boolean;
  isUnknown: boolean;
}

/**
 * Normalize a raw location string from UW API
 */
export function normalizeLocation(raw: string | null | undefined): ParsedLocation {
  if (!raw) {
    return {
      normalized: null,
      building: null,
      room: null,
      isOnline: false,
      isUnknown: true,
    };
  }

  let location = raw.trim().toUpperCase();

  // Check for online indicators
  for (const indicator of ONLINE_INDICATORS) {
    if (location.includes(indicator)) {
      return {
        normalized: "Online",
        building: null,
        room: null,
        isOnline: true,
        isUnknown: false,
      };
    }
  }

  // Remove common prefixes
  for (const prefix of LOCATION_PREFIXES) {
    if (location.startsWith(prefix)) {
      location = location.slice(prefix.length).trim();
    }
  }

  // If location is empty or just "U" after prefix removal
  if (!location || location === "U") {
    return {
      normalized: null,
      building: null,
      room: null,
      isOnline: false,
      isUnknown: true,
    };
  }

  // Try to parse building and room (e.g., "MC 2066", "E7 4053", "RCH 101")
  // Pattern: Building code (letters + optional digit) followed by room number
  const match = location.match(/^([A-Z]+\d?)\s+(.+)$/);

  if (match) {
    return {
      normalized: `${match[1]} ${match[2]}`,
      building: match[1],
      room: match[2],
      isOnline: false,
      isUnknown: false,
    };
  }

  // Just a building code without room
  if (/^[A-Z]+\d?$/.test(location)) {
    return {
      normalized: location,
      building: location,
      room: null,
      isOnline: false,
      isUnknown: false,
    };
  }

  // Unknown format, return as-is
  return {
    normalized: location,
    building: location.split(" ")[0] || null,
    room: null,
    isOnline: false,
    isUnknown: true,
  };
}

/**
 * Common UW building codes with full names
 */
export const BUILDING_NAMES: Record<string, string> = {
  MC: "Mathematics & Computer",
  DC: "Davis Centre",
  E7: "Engineering 7",
  E5: "Engineering 5",
  E3: "Engineering 3",
  E2: "Engineering 2",
  RCH: "Renison College Hall",
  DWE: "Douglas Wright Engineering",
  QNC: "Quantum-Nano Centre",
  EIT: "Centre for Environmental & Information Technology",
  STC: "Science Teaching Complex",
  PHY: "Physics",
  B1: "Biology 1",
  B2: "Biology 2",
  AL: "Arts Lecture Hall",
  HH: "Hagey Hall",
  ML: "Modern Languages",
  PAS: "Psychology, Anthropology, Sociology",
  REN: "Renison University College",
  STJ: "St. Jerome's University",
  CGR: "Conrad Grebel University College",
  STP: "St. Paul's University College",
  BMH: "B.C. Matthews Hall",
  CPH: "Carl A. Pollock Hall",
  ECH: "East Campus Hall",
  EV1: "Environment 1",
  EV2: "Environment 2",
  EV3: "Environment 3",
  GSC: "General Services Complex",
  LIB: "Dana Porter Library",
  DP: "Dana Porter Library",
  OPT: "Optometry",
  TC: "Tatham Centre",
  SCH: "South Campus Hall",
};

/**
 * Get the full building name from a code
 */
export function getBuildingName(code: string | null): string | null {
  if (!code) return null;
  return BUILDING_NAMES[code.toUpperCase()] || null;
}

/**
 * Format location for display
 */
export function formatLocation(location: ParsedLocation): string {
  if (location.isOnline) return "Online";
  if (location.isUnknown || !location.normalized) return "TBA";
  return location.normalized;
}
