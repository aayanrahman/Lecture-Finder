"use client";

import { cn } from "@/lib/utils/cn";
import { Users } from "lucide-react";

interface SeatIndicatorProps {
  capacity: number;
  enrolled: number;
  className?: string;
  showNumbers?: boolean;
}

export function SeatIndicator({
  capacity,
  enrolled,
  className,
  showNumbers = true,
}: SeatIndicatorProps) {
  if (capacity === 0) {
    return (
      <span className={cn("text-sm text-muted-foreground", className)}>
        Capacity unknown
      </span>
    );
  }

  const available = Math.max(0, capacity - enrolled);
  const percentage = (available / capacity) * 100;

  let status: "high" | "medium" | "low";
  let statusText: string;
  let colorClass: string;

  if (percentage >= 30) {
    status = "high";
    statusText = "Good availability";
    colorClass = "text-green-600 dark:text-green-400";
  } else if (percentage >= 10) {
    status = "medium";
    statusText = "Limited seats";
    colorClass = "text-yellow-600 dark:text-yellow-400";
  } else {
    status = "low";
    statusText = percentage === 0 ? "Full" : "Few seats left";
    colorClass = "text-red-600 dark:text-red-400";
  }

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="flex items-center gap-1.5">
        <Users className={cn("h-4 w-4", colorClass)} />
        <span className={cn("text-sm font-medium", colorClass)}>
          {statusText}
        </span>
      </div>
      {showNumbers && (
        <span className="text-sm text-muted-foreground">
          ({available}/{capacity})
        </span>
      )}
    </div>
  );
}

export function SeatLikelihoodBar({
  likelihood,
  className,
}: {
  likelihood: number;
  className?: string;
}) {
  const percentage = Math.round(likelihood * 100);

  let colorClass: string;
  if (likelihood >= 0.3) {
    colorClass = "bg-green-500";
  } else if (likelihood >= 0.1) {
    colorClass = "bg-yellow-500";
  } else {
    colorClass = "bg-red-500";
  }

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-muted">
        <div
          className={cn("h-full transition-all", colorClass)}
          style={{ width: `${percentage}%` }}
        />
      </div>
      <span className="text-xs text-muted-foreground">{percentage}% open</span>
    </div>
  );
}
