"use client";

import { useQuery } from "@tanstack/react-query";
import type { LectureData } from "@/components/lectures/lecture-card";

interface LecturesResponse {
  lectures: LectureData[];
  count: number;
  offset: number;
  limit: number;
}

interface SurpriseResponse {
  lecture: (LectureData & { score: number }) | null;
  message?: string;
}

interface UseLecturesOptions {
  subjects?: string[];
  components?: string[];
  limit?: number;
  enabled?: boolean;
}

export function useLecturesNow(options: UseLecturesOptions = {}) {
  const { subjects, components, limit = 20, enabled = true } = options;

  return useQuery<LecturesResponse>({
    queryKey: ["lectures", "now", { subjects, components, limit }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (subjects?.length) params.set("subjects", subjects.join(","));
      if (components?.length) params.set("components", components.join(","));
      params.set("limit", String(limit));

      const res = await fetch(`/api/lectures/now?${params}`);
      if (!res.ok) throw new Error("Failed to fetch lectures");
      return res.json();
    },
    enabled,
    refetchInterval: 60 * 1000, // Refetch every minute
  });
}

export function useLecturesSoon(options: UseLecturesOptions & { minutes?: number } = {}) {
  const { subjects, components, limit = 20, minutes = 60, enabled = true } = options;

  return useQuery<LecturesResponse>({
    queryKey: ["lectures", "soon", { subjects, components, limit, minutes }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (subjects?.length) params.set("subjects", subjects.join(","));
      if (components?.length) params.set("components", components.join(","));
      params.set("limit", String(limit));
      params.set("minutes", String(minutes));

      const res = await fetch(`/api/lectures/soon?${params}`);
      if (!res.ok) throw new Error("Failed to fetch lectures");
      return res.json();
    },
    enabled,
    refetchInterval: 60 * 1000,
  });
}

interface UseSurpriseOptions {
  preferNew?: boolean;
  excludeComponents?: string[];
  enabled?: boolean;
}

export function useSurpriseLecture(options: UseSurpriseOptions = {}) {
  const { preferNew = true, excludeComponents = [], enabled = false } = options;

  return useQuery<SurpriseResponse>({
    queryKey: ["lectures", "surprise", { preferNew, excludeComponents }],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.set("preferNew", String(preferNew));
      if (excludeComponents.length) {
        params.set("excludeComponents", excludeComponents.join(","));
      }

      const res = await fetch(`/api/lectures/surprise?${params}`);
      if (!res.ok) throw new Error("Failed to fetch surprise lecture");
      return res.json();
    },
    enabled,
    staleTime: 0, // Always fetch fresh
  });
}
