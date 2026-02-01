"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TimeBadge } from "./time-badge";
import { SeatIndicator } from "./seat-indicator";
import { formatTimeRange } from "@/lib/utils/time";
import { cn } from "@/lib/utils/cn";
import {
  MapPin,
  Clock,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Sparkles,
  EyeOff,
} from "lucide-react";

export interface LectureData {
  id: string;
  course_id: string;
  component: string;
  section: string | null;
  time_start: string;
  time_end: string;
  location_name: string | null;
  building: string | null;
  room: string | null;
  capacity: number;
  enrolled: number;
  instructor: string | null;
  subject: string;
  catalog_number: string;
  title: string;
  seat_likelihood: number;
  minutes_remaining?: number;
  minutes_until_start?: number;
  isNewSubject?: boolean;
  isNewBuilding?: boolean;
}

interface LectureCardProps {
  lecture: LectureData;
  variant?: "default" | "surprise" | "compact";
  onCheckin?: (id: string) => void;
  onHide?: (id: string) => void;
  isCheckingIn?: boolean;
  showCheckinButton?: boolean;
}

export function LectureCard({
  lecture,
  variant = "default",
  onCheckin,
  onHide,
  isCheckingIn = false,
  showCheckinButton = true,
}: LectureCardProps) {
  const [expanded, setExpanded] = useState(false);

  const isHappeningNow = lecture.minutes_remaining !== undefined;

  return (
    <Card
      className={cn(
        "relative overflow-hidden transition-all",
        variant === "surprise" && "border-2 border-primary",
        variant === "compact" && "p-3"
      )}
    >
      {/* New badges */}
      {(lecture.isNewSubject || lecture.isNewBuilding) && (
        <div className="absolute right-2 top-2 flex gap-1">
          {lecture.isNewSubject && (
            <Badge variant="secondary" className="text-xs">
              <Sparkles className="mr-1 h-3 w-3" />
              New Subject
            </Badge>
          )}
          {lecture.isNewBuilding && (
            <Badge variant="outline" className="text-xs">
              New Building
            </Badge>
          )}
        </div>
      )}

      <div className={cn("p-4", variant === "compact" && "p-3")}>
        {/* Header */}
        <div className="mb-2 flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="mb-1 flex flex-wrap items-center gap-2">
              <Badge variant="outline" className="font-mono text-xs">
                {lecture.subject} {lecture.catalog_number}
              </Badge>
              <Badge variant="secondary" className="text-xs">
                {lecture.component}
              </Badge>
              <TimeBadge
                minutesRemaining={lecture.minutes_remaining}
                minutesUntilStart={lecture.minutes_until_start}
                isHappeningNow={isHappeningNow}
              />
            </div>
            <h3 className="line-clamp-2 text-base font-semibold leading-tight">
              {lecture.title}
            </h3>
          </div>
        </div>

        {/* Details */}
        <div className="space-y-1.5 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 shrink-0" />
            <span>{formatTimeRange(lecture.time_start, lecture.time_end)}</span>
          </div>

          {lecture.location_name && (
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0" />
              <span>{lecture.location_name}</span>
            </div>
          )}

          <SeatIndicator
            capacity={lecture.capacity}
            enrolled={lecture.enrolled}
            showNumbers={false}
          />
        </div>

        {/* Expanded details */}
        {expanded && (
          <div className="mt-3 space-y-1.5 border-t pt-3 text-sm">
            {lecture.instructor && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <BookOpen className="h-4 w-4" />
                <span>{lecture.instructor}</span>
              </div>
            )}
            <p className="text-muted-foreground">
              Section {lecture.section} | {lecture.capacity - lecture.enrolled}{" "}
              seats available
            </p>
          </div>
        )}

        {/* Actions */}
        <div className="mt-3 flex items-center gap-2">
          {showCheckinButton && onCheckin && (
            <Button
              onClick={() => onCheckin(lecture.id)}
              disabled={isCheckingIn}
              size="sm"
              className="flex-1"
            >
              {isCheckingIn ? "Checking in..." : "Check In"}
            </Button>
          )}

          <Button
            variant="ghost"
            size="sm"
            onClick={() => setExpanded(!expanded)}
            className="shrink-0"
          >
            {expanded ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </Button>

          {onHide && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onHide(lecture.id)}
              className="shrink-0 text-muted-foreground hover:text-destructive"
            >
              <EyeOff className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
