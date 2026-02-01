"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

interface CheckinParams {
  meetingId: string;
  latitude?: number;
  longitude?: number;
}

interface CheckinResponse {
  success: boolean;
  checkinId: string;
  xp: {
    total: number;
    base: number;
    new_subject: number;
    new_building: number;
    streak: number;
  };
  newStreak: number;
  newBadges: string[];
}

export function useCheckin() {
  const queryClient = useQueryClient();

  return useMutation<CheckinResponse, Error, CheckinParams>({
    mutationFn: async ({ meetingId, latitude, longitude }) => {
      const res = await fetch("/api/checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ meetingId, latitude, longitude }),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Failed to check in");
      }

      return res.json();
    },
    onSuccess: () => {
      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: ["user"] });
      queryClient.invalidateQueries({ queryKey: ["targets"] });
      queryClient.invalidateQueries({ queryKey: ["checkins"] });
    },
  });
}
