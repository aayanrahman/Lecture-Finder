"use client";

import { Header } from "@/components/layout/header";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen, Building, Compass, Target, Flame } from "lucide-react";

// Mock data - replace with real hook
const mockTargets = {
  week_start: "2025-01-27",
  goal_lectures: 5,
  goal_new_subjects: 2,
  goal_buildings: 3,
  completed_lectures: 3,
  completed_new_subjects: 1,
  completed_buildings: 2,
};

const mockStreak = 4;

export default function TargetsPage() {
  const targets = mockTargets;
  const isLoading = false;

  const goals = [
    {
      label: "Lectures Attended",
      icon: BookOpen,
      current: targets.completed_lectures,
      goal: targets.goal_lectures,
      color: "bg-blue-500",
    },
    {
      label: "New Subjects",
      icon: Compass,
      current: targets.completed_new_subjects,
      goal: targets.goal_new_subjects,
      color: "bg-green-500",
    },
    {
      label: "Buildings Visited",
      icon: Building,
      current: targets.completed_buildings,
      goal: targets.goal_buildings,
      color: "bg-purple-500",
    },
  ];

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Header title="Weekly Goals" />
        <TargetsSkeleton />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Header title="Weekly Goals" subtitle="Track your progress" />

      {/* Streak */}
      <Card className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-orange-100 dark:bg-orange-900/30">
              <Flame className="h-6 w-6 text-orange-500" />
            </div>
            <div>
              <p className="font-semibold">{mockStreak} Day Streak</p>
              <p className="text-sm text-muted-foreground">Keep it going!</p>
            </div>
          </div>
          <Badge variant="secondary" className="text-lg">
            +{mockStreak * 5} XP/day
          </Badge>
        </div>
      </Card>

      {/* Weekly Targets */}
      <Card className="p-4">
        <div className="mb-4 flex items-center gap-2">
          <Target className="h-5 w-5 text-primary" />
          <h2 className="font-semibold">This Week</h2>
        </div>

        <div className="space-y-5">
          {goals.map((goal) => {
            const percentage = Math.min(
              100,
              (goal.current / goal.goal) * 100
            );
            const isComplete = goal.current >= goal.goal;

            return (
              <div key={goal.label} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <goal.icon className="h-4 w-4 text-muted-foreground" />
                    <span>{goal.label}</span>
                    {isComplete && (
                      <Badge
                        variant="secondary"
                        className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                      >
                        Complete!
                      </Badge>
                    )}
                  </div>
                  <span className="font-medium">
                    {goal.current} / {goal.goal}
                  </span>
                </div>
                <Progress
                  value={percentage}
                  className="h-2"
                  indicatorClassName={goal.color}
                />
              </div>
            );
          })}
        </div>
      </Card>

      {/* XP Rewards Info */}
      <Card className="p-4">
        <h3 className="mb-3 font-semibold">XP Rewards</h3>
        <div className="space-y-2 text-sm text-muted-foreground">
          <div className="flex justify-between">
            <span>Check-in</span>
            <span className="font-medium text-foreground">+25 XP</span>
          </div>
          <div className="flex justify-between">
            <span>New subject this week</span>
            <span className="font-medium text-foreground">+15 XP</span>
          </div>
          <div className="flex justify-between">
            <span>New building this week</span>
            <span className="font-medium text-foreground">+10 XP</span>
          </div>
          <div className="flex justify-between">
            <span>Streak bonus (per day, max 7)</span>
            <span className="font-medium text-foreground">+5 XP</span>
          </div>
        </div>
      </Card>
    </div>
  );
}

function TargetsSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-20 w-full" />
      <Skeleton className="h-48 w-full" />
      <Skeleton className="h-32 w-full" />
    </div>
  );
}
