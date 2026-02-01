/**
 * UW OpenData API v3 Client
 * Server-side only - never import in client components!
 */

const UW_API_BASE = "https://openapi.data.uwaterloo.ca/v3";

interface RequestOptions {
  retries?: number;
  retryDelay?: number;
}

async function fetchWithRetry(
  url: string,
  options: RequestOptions = {}
): Promise<Response> {
  const { retries = 3, retryDelay = 1000 } = options;

  const apiKey = process.env.UW_OPENDATA_API_KEY;
  if (!apiKey) {
    throw new Error("UW_OPENDATA_API_KEY environment variable is not set");
  }

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await fetch(url, {
        headers: {
          "x-api-key": apiKey,
          Accept: "application/json",
        },
      });

      if (response.ok) {
        return response;
      }

      // Rate limiting - wait and retry
      if (response.status === 429) {
        const waitTime = retryDelay * Math.pow(2, attempt);
        console.log(`Rate limited, waiting ${waitTime}ms before retry...`);
        await new Promise((resolve) => setTimeout(resolve, waitTime));
        continue;
      }

      // Server error - retry
      if (response.status >= 500) {
        if (attempt < retries) {
          await new Promise((resolve) =>
            setTimeout(resolve, retryDelay * Math.pow(2, attempt))
          );
          continue;
        }
      }

      throw new Error(`API request failed: ${response.status} ${response.statusText}`);
    } catch (error) {
      if (attempt === retries) {
        throw error;
      }
      await new Promise((resolve) =>
        setTimeout(resolve, retryDelay * Math.pow(2, attempt))
      );
    }
  }

  throw new Error("Max retries exceeded");
}

// Response types based on UW API v3
export interface UWTerm {
  termCode: string;
  name: string;
  nameShort: string;
  termBeginDate: string;
  termEndDate: string;
  sixtyPercentCompleteDate: string;
  associatedAcademicCareer: string;
}

export interface UWCourseId {
  courseId: string;
  courseOfferNumber: number;
}

export interface UWScheduleClass {
  classSection: string;
  classType: string;
  scheduleStartDate: string;
  scheduleEndDate: string;
  classMeetingStartTime: string | null;
  classMeetingEndTime: string | null;
  classMeetingDayPatternCode: string | null;
  classMeetingWeekPatternCode: string | null;
  locationName: string | null;
  instructorData: Array<{
    instructorFirstName: string | null;
    instructorLastName: string | null;
    instructorRoleCode: string;
  }> | null;
  enrolledStudents: number;
  maxEnrollmentCapacity: number;
}

export interface UWCourseSchedule {
  courseId: string;
  courseOfferNumber: number;
  termCode: string;
  subjectCode: string;
  catalogNumber: string;
  scheduleData: UWScheduleClass[];
}

export interface UWCourse {
  courseId: string;
  courseOfferNumber: number;
  termCode: string;
  subjectCode: string;
  catalogNumber: string;
  title: string;
  description: string | null;
  requirementsDescription: string | null;
  gradingBasis: string;
  courseComponentCode: string;
  enrollConsentCode: string;
  enrollConsentDescription: string | null;
}

/**
 * Get the current academic term
 */
export async function getCurrentTerm(): Promise<UWTerm> {
  const response = await fetchWithRetry(`${UW_API_BASE}/Terms/current`);
  return response.json();
}

/**
 * Get all course IDs that have schedules for a term
 */
export async function getScheduledCourseIds(termCode: string): Promise<UWCourseId[]> {
  const response = await fetchWithRetry(`${UW_API_BASE}/ClassSchedules/${termCode}`);
  return response.json();
}

/**
 * Get schedule data for a specific course
 */
export async function getCourseSchedule(
  termCode: string,
  courseId: string
): Promise<UWCourseSchedule | null> {
  try {
    const response = await fetchWithRetry(
      `${UW_API_BASE}/ClassSchedules/${termCode}/${courseId}`
    );
    return response.json();
  } catch (error) {
    console.error(`Failed to fetch schedule for course ${courseId}:`, error);
    return null;
  }
}

/**
 * Get course catalog info
 */
export async function getCourseInfo(
  termCode: string,
  courseId: string
): Promise<UWCourse | null> {
  try {
    const response = await fetchWithRetry(
      `${UW_API_BASE}/Courses/${termCode}/${courseId}`
    );
    const data = await response.json();
    // API might return an array or single object
    return Array.isArray(data) ? data[0] : data;
  } catch (error) {
    console.error(`Failed to fetch course info for ${courseId}:`, error);
    return null;
  }
}

/**
 * Get building locations
 */
export async function getLocations(): Promise<unknown> {
  const response = await fetchWithRetry(`${UW_API_BASE}/Locations`);
  return response.json();
}

/**
 * Process courses in batches with rate limiting
 */
export async function processBatches<T, R>(
  items: T[],
  processor: (item: T) => Promise<R | null>,
  options: {
    batchSize?: number;
    delayBetweenBatches?: number;
    onProgress?: (processed: number, total: number) => void;
  } = {}
): Promise<R[]> {
  const { batchSize = 10, delayBetweenBatches = 500, onProgress } = options;
  const results: R[] = [];

  for (let i = 0; i < items.length; i += batchSize) {
    const batch = items.slice(i, i + batchSize);
    const batchResults = await Promise.all(batch.map(processor));

    const validResults = batchResults.filter((r): r is NonNullable<typeof r> => r !== null);
    results.push(...(validResults as R[]));

    onProgress?.(Math.min(i + batchSize, items.length), items.length);

    // Delay between batches to avoid rate limiting
    if (i + batchSize < items.length) {
      await new Promise((resolve) => setTimeout(resolve, delayBetweenBatches));
    }
  }

  return results;
}
