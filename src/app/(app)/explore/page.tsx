"use client";

import { useState } from "react";
import { Header } from "@/components/layout/header";
import { LectureList } from "@/components/lectures/lecture-list";
import { useLecturesNow, useLecturesSoon } from "@/hooks/use-lectures";
import { useCheckin } from "@/hooks/use-checkin";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function ExplorePage() {
  const [checkingInId, setCheckingInId] = useState<string | null>(null);

  const {
    data: nowData,
    isLoading: isLoadingNow,
    refetch: refetchNow,
  } = useLecturesNow();

  const {
    data: soonData,
    isLoading: isLoadingSoon,
    refetch: refetchSoon,
  } = useLecturesSoon({ minutes: 60 });

  const checkinMutation = useCheckin();

  const handleCheckin = async (meetingId: string) => {
    setCheckingInId(meetingId);
    try {
      await checkinMutation.mutateAsync({ meetingId });
      // Could show a success toast here
    } catch (error) {
      console.error("Check-in failed:", error);
      // Could show an error toast here
    } finally {
      setCheckingInId(null);
    }
  };

  const handleHide = (meetingId: string) => {
    // TODO: Implement hide functionality
    console.log("Hide meeting:", meetingId);
  };

  const handleRefresh = () => {
    refetchNow();
    refetchSoon();
  };

  return (
    <div className="space-y-6">
      <Header title="Explore" subtitle="Find lectures at UW">
        <Button variant="ghost" size="icon" onClick={handleRefresh}>
          <RefreshCw className="h-5 w-5" />
        </Button>
      </Header>

      {/* Disclaimer */}
      <div className="flex items-start gap-2 rounded-lg border border-yellow-200 bg-yellow-50 p-3 text-sm text-yellow-800 dark:border-yellow-900/50 dark:bg-yellow-900/20 dark:text-yellow-200">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
        <p>
          Some classes may be restricted. Always respect instructor and
          department policies.
        </p>
      </div>

      {/* Happening Now */}
      <section>
        <div className="mb-3 flex items-center gap-2">
          <h2 className="text-lg font-semibold">Happening Now</h2>
          {nowData && nowData.lectures.length > 0 && (
            <Badge variant="secondary">{nowData.lectures.length}</Badge>
          )}
        </div>
        <LectureList
          lectures={nowData?.lectures || []}
          isLoading={isLoadingNow}
          emptyMessage="No lectures happening right now"
          onCheckin={handleCheckin}
          onHide={handleHide}
          checkingInId={checkingInId}
        />
      </section>

      {/* Starting Soon */}
      <section>
        <div className="mb-3 flex items-center gap-2">
          <h2 className="text-lg font-semibold">Starting Soon</h2>
          {soonData && soonData.lectures.length > 0 && (
            <Badge variant="secondary">{soonData.lectures.length}</Badge>
          )}
        </div>
        <LectureList
          lectures={soonData?.lectures || []}
          isLoading={isLoadingSoon}
          emptyMessage="No lectures starting in the next hour"
          onCheckin={handleCheckin}
          onHide={handleHide}
          checkingInId={checkingInId}
        />
      </section>
    </div>
  );
}
