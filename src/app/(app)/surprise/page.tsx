"use client";

import { useState } from "react";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LectureCard, type LectureData } from "@/components/lectures/lecture-card";
import { useCheckin } from "@/hooks/use-checkin";
import { Shuffle, Loader2, Sparkles, MapPin, Clock } from "lucide-react";
import { formatTimeRange } from "@/lib/utils/time";

export default function SurprisePage() {
  const [isLoading, setIsLoading] = useState(false);
  const [lecture, setLecture] = useState<(LectureData & { score: number }) | null>(
    null
  );
  const [message, setMessage] = useState<string | null>(null);
  const [checkingIn, setCheckingIn] = useState(false);

  const checkinMutation = useCheckin();

  const handleSurprise = async () => {
    setIsLoading(true);
    setLecture(null);
    setMessage(null);

    try {
      const res = await fetch("/api/lectures/surprise?preferNew=true");
      const data = await res.json();

      if (data.lecture) {
        setLecture(data.lecture);
      } else {
        setMessage(data.message || "No lectures available right now");
      }
    } catch (error) {
      console.error("Failed to get surprise lecture:", error);
      setMessage("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCheckin = async () => {
    if (!lecture) return;

    setCheckingIn(true);
    try {
      await checkinMutation.mutateAsync({ meetingId: lecture.id });
      // Success - could show XP animation here
    } catch (error) {
      console.error("Check-in failed:", error);
    } finally {
      setCheckingIn(false);
    }
  };

  return (
    <div className="space-y-6">
      <Header
        title="Surprise Me"
        subtitle="Discover something new"
      />

      <div className="flex flex-col items-center gap-8 py-8">
        {/* Main Button */}
        {!lecture && (
          <Button
            onClick={handleSurprise}
            disabled={isLoading}
            size="lg"
            className="h-32 w-32 rounded-full text-xl font-bold shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-xl"
          >
            {isLoading ? (
              <Loader2 className="h-10 w-10 animate-spin" />
            ) : (
              <div className="flex flex-col items-center gap-1">
                <Shuffle className="h-10 w-10" />
                <span className="text-sm">Go!</span>
              </div>
            )}
          </Button>
        )}

        {/* Message when no lectures */}
        {message && (
          <Card className="w-full max-w-sm p-6 text-center">
            <p className="text-muted-foreground">{message}</p>
            <Button onClick={handleSurprise} variant="outline" className="mt-4">
              Try Again
            </Button>
          </Card>
        )}

        {/* Lecture Result */}
        {lecture && (
          <div className="w-full space-y-4">
            {/* New indicators */}
            {(lecture.isNewSubject || lecture.isNewBuilding) && (
              <div className="flex justify-center gap-2">
                {lecture.isNewSubject && (
                  <Badge className="bg-gradient-to-r from-purple-500 to-pink-500">
                    <Sparkles className="mr-1 h-3 w-3" />
                    New Subject!
                  </Badge>
                )}
                {lecture.isNewBuilding && (
                  <Badge variant="outline">
                    <MapPin className="mr-1 h-3 w-3" />
                    New Building!
                  </Badge>
                )}
              </div>
            )}

            {/* Lecture Card */}
            <Card className="border-2 border-primary p-4">
              <div className="mb-3">
                <div className="mb-1 flex items-center gap-2">
                  <Badge variant="outline" className="font-mono">
                    {lecture.subject} {lecture.catalog_number}
                  </Badge>
                  <Badge variant="secondary">{lecture.component}</Badge>
                </div>
                <h3 className="text-xl font-bold">{lecture.title}</h3>
              </div>

              <div className="space-y-2 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  <span>
                    {formatTimeRange(lecture.time_start, lecture.time_end)}
                  </span>
                  <Badge variant="secondary" className="text-xs">
                    in {lecture.minutes_until_start}m
                  </Badge>
                </div>
                {lecture.location_name && (
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    <span>{lecture.location_name}</span>
                  </div>
                )}
                {lecture.instructor && (
                  <p className="text-muted-foreground">{lecture.instructor}</p>
                )}
              </div>

              <div className="mt-4 flex gap-2">
                <Button
                  onClick={handleCheckin}
                  disabled={checkingIn}
                  className="flex-1"
                >
                  {checkingIn ? "Checking in..." : "Check In"}
                </Button>
                <Button variant="outline" onClick={handleSurprise}>
                  <Shuffle className="h-4 w-4" />
                </Button>
              </div>
            </Card>

            {/* Try again */}
            <div className="text-center">
              <Button variant="ghost" onClick={handleSurprise} className="text-sm">
                Not feeling it? Try another
              </Button>
            </div>
          </div>
        )}

        {/* Info text */}
        {!lecture && !message && !isLoading && (
          <p className="max-w-xs text-center text-sm text-muted-foreground">
            We&apos;ll pick a lecture starting in 30-90 minutes based on your
            preferences and exploration history.
          </p>
        )}
      </div>
    </div>
  );
}
