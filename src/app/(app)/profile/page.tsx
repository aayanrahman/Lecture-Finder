"use client";

import { Header } from "@/components/layout/header";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  getLevelInfo,
  getNextLevel,
  getLevelProgress,
  getXPToNextLevel,
} from "@/lib/constants/xp";
import { BADGES, getBadge } from "@/lib/constants/badges";
import {
  Flame,
  Trophy,
  BookOpen,
  Building,
  Award,
  LogOut,
  Settings,
} from "lucide-react";

// Mock data - replace with real hook
const mockUser = {
  user_id: "123",
  handle: "Explorer",
  email: "user@uwaterloo.ca",
  total_xp: 425,
  current_streak: 4,
  longest_streak: 7,
};

const mockBadges = ["first_checkin", "checkins_5", "streak_3", "subjects_3"];

const mockStats = {
  totalCheckins: 12,
  subjectsVisited: 5,
  buildingsVisited: 4,
};

export default function ProfilePage() {
  const user = mockUser;
  const badges = mockBadges;
  const isLoading = false;

  const level = getLevelInfo(user.total_xp);
  const nextLevel = getNextLevel(user.total_xp);
  const levelProgress = getLevelProgress(user.total_xp);
  const xpToNext = getXPToNextLevel(user.total_xp);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Header title="Profile" />
        <ProfileSkeleton />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Header title="Profile">
        <Button variant="ghost" size="icon">
          <Settings className="h-5 w-5" />
        </Button>
      </Header>

      {/* XP and Level */}
      <Card className="p-4">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary/60 text-2xl font-bold text-primary-foreground">
            {level.level}
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-bold">{level.name}</h2>
            <p className="text-sm text-muted-foreground">
              {user.total_xp.toLocaleString()} XP
            </p>
          </div>
          {user.current_streak > 0 && (
            <Badge variant="secondary" className="flex items-center gap-1">
              <Flame className="h-4 w-4 text-orange-500" />
              {user.current_streak}
            </Badge>
          )}
        </div>

        {nextLevel && (
          <div className="mt-4 space-y-1">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Level {level.level}</span>
              <span>Level {nextLevel.level}</span>
            </div>
            <Progress value={levelProgress} className="h-2" />
            <p className="text-center text-xs text-muted-foreground">
              {xpToNext} XP to {nextLevel.name}
            </p>
          </div>
        )}
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="p-3 text-center">
          <BookOpen className="mx-auto mb-1 h-5 w-5 text-muted-foreground" />
          <p className="text-2xl font-bold">{mockStats.totalCheckins}</p>
          <p className="text-xs text-muted-foreground">Check-ins</p>
        </Card>
        <Card className="p-3 text-center">
          <Trophy className="mx-auto mb-1 h-5 w-5 text-muted-foreground" />
          <p className="text-2xl font-bold">{mockStats.subjectsVisited}</p>
          <p className="text-xs text-muted-foreground">Subjects</p>
        </Card>
        <Card className="p-3 text-center">
          <Building className="mx-auto mb-1 h-5 w-5 text-muted-foreground" />
          <p className="text-2xl font-bold">{mockStats.buildingsVisited}</p>
          <p className="text-xs text-muted-foreground">Buildings</p>
        </Card>
      </div>

      {/* Badges */}
      <Card className="p-4">
        <div className="mb-3 flex items-center gap-2">
          <Award className="h-5 w-5 text-primary" />
          <h3 className="font-semibold">Badges</h3>
          <Badge variant="secondary">{badges.length}</Badge>
        </div>

        {badges.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No badges earned yet. Start exploring!
          </p>
        ) : (
          <div className="grid grid-cols-4 gap-3">
            {badges.map((badgeId) => {
              const badge = getBadge(badgeId);
              if (!badge) return null;

              return (
                <div
                  key={badgeId}
                  className="flex flex-col items-center gap-1 text-center"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Award className="h-6 w-6" />
                  </div>
                  <p className="text-xs font-medium leading-tight">
                    {badge.name}
                  </p>
                </div>
              );
            })}
          </div>
        )}

        {badges.length > 0 && badges.length < Object.keys(BADGES).length && (
          <p className="mt-3 text-center text-xs text-muted-foreground">
            {Object.keys(BADGES).length - badges.length} more badges to unlock
          </p>
        )}
      </Card>

      {/* Account */}
      <Card className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium">{user.email}</p>
            <p className="text-sm text-muted-foreground">Signed in</p>
          </div>
          <Button variant="ghost" size="sm" className="text-destructive">
            <LogOut className="mr-2 h-4 w-4" />
            Sign Out
          </Button>
        </div>
      </Card>
    </div>
  );
}

function ProfileSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-28 w-full" />
      <div className="grid grid-cols-3 gap-3">
        <Skeleton className="h-20" />
        <Skeleton className="h-20" />
        <Skeleton className="h-20" />
      </div>
      <Skeleton className="h-40 w-full" />
    </div>
  );
}
