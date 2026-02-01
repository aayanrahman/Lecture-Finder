"use client";

import { LectureCard, type LectureData } from "./lecture-card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils/cn";

interface LectureListProps {
  lectures: LectureData[];
  isLoading?: boolean;
  emptyMessage?: string;
  onCheckin?: (id: string) => void;
  onHide?: (id: string) => void;
  checkingInId?: string | null;
  showCheckinButton?: boolean;
  className?: string;
}

export function LectureList({
  lectures,
  isLoading = false,
  emptyMessage = "No lectures found",
  onCheckin,
  onHide,
  checkingInId,
  showCheckinButton = true,
  className,
}: LectureListProps) {
  if (isLoading) {
    return (
      <div className={cn("space-y-3", className)}>
        {[1, 2, 3].map((i) => (
          <LectureCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (lectures.length === 0) {
    return (
      <div className={cn("py-8 text-center", className)}>
        <p className="text-muted-foreground">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className={cn("space-y-3", className)}>
      {lectures.map((lecture) => (
        <LectureCard
          key={lecture.id}
          lecture={lecture}
          onCheckin={onCheckin}
          onHide={onHide}
          isCheckingIn={checkingInId === lecture.id}
          showCheckinButton={showCheckinButton}
        />
      ))}
    </div>
  );
}

function LectureCardSkeleton() {
  return (
    <div className="rounded-xl border bg-card p-4">
      <div className="mb-2 flex gap-2">
        <Skeleton className="h-5 w-16 rounded-full" />
        <Skeleton className="h-5 w-12 rounded-full" />
      </div>
      <Skeleton className="mb-3 h-5 w-3/4" />
      <div className="space-y-2">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-4 w-28" />
      </div>
      <div className="mt-3 flex gap-2">
        <Skeleton className="h-9 flex-1" />
        <Skeleton className="h-9 w-9" />
      </div>
    </div>
  );
}

export { LectureCardSkeleton };
