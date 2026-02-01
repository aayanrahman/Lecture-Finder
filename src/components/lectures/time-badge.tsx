"use client";

import { cn } from "@/lib/utils/cn";
import { Clock } from "lucide-react";

interface TimeBadgeProps {
  minutesRemaining?: number;
  minutesUntilStart?: number;
  isHappeningNow?: boolean;
  className?: string;
}

export function TimeBadge({
  minutesRemaining,
  minutesUntilStart,
  isHappeningNow,
  className,
}: TimeBadgeProps) {
  if (isHappeningNow && minutesRemaining !== undefined) {
    const isEnding = minutesRemaining <= 10;

    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium",
          isEnding
            ? "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400"
            : "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
          className
        )}
      >
        <span className="relative flex h-2 w-2">
          <span
            className={cn(
              "absolute inline-flex h-full w-full animate-ping rounded-full opacity-75",
              isEnding ? "bg-orange-400" : "bg-green-400"
            )}
          />
          <span
            className={cn(
              "relative inline-flex h-2 w-2 rounded-full",
              isEnding ? "bg-orange-500" : "bg-green-500"
            )}
          />
        </span>
        {isEnding ? `${minutesRemaining}m left` : "Live"}
      </span>
    );
  }

  if (minutesUntilStart !== undefined) {
    const isSoon = minutesUntilStart <= 15;

    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium",
          isSoon
            ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
            : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400",
          className
        )}
      >
        <Clock className="h-3 w-3" />
        {minutesUntilStart <= 60
          ? `in ${minutesUntilStart}m`
          : `in ${Math.round(minutesUntilStart / 60)}h`}
      </span>
    );
  }

  return null;
}
