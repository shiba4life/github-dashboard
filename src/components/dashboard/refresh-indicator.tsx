"use client";

import { Button } from "@/components/ui/button";

interface RefreshIndicatorProps {
  secondsUntilRefresh: number;
  loading: boolean;
  onRefresh: () => void;
  fetchedAt: string | undefined;
}

export function RefreshIndicator({
  secondsUntilRefresh,
  loading,
  onRefresh,
  fetchedAt,
}: RefreshIndicatorProps) {
  return (
    <div className="flex items-center gap-3">
      {fetchedAt && (
        <span className="text-xs text-muted-foreground">
          Last updated: {new Date(fetchedAt).toLocaleTimeString()}
        </span>
      )}
      <span className="text-xs text-muted-foreground tabular-nums">
        {loading ? "Refreshing..." : `${secondsUntilRefresh}s`}
      </span>
      <Button
        variant="outline"
        size="sm"
        onClick={onRefresh}
        disabled={loading}
        className="h-7 text-xs"
      >
        {loading ? "..." : "Refresh"}
      </Button>
    </div>
  );
}
