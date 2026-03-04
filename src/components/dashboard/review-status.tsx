"use client";

import { Badge } from "@/components/ui/badge";
import type { ReviewSummary } from "@/lib/github/types";

interface ReviewStatusProps {
  reviews: ReviewSummary[];
}

export function ReviewStatus({ reviews }: ReviewStatusProps) {
  if (reviews.length === 0) {
    return <span className="text-xs text-muted-foreground">No reviews</span>;
  }

  // Get latest review per user
  const latestByUser = new Map<string, ReviewSummary>();
  for (const r of reviews) {
    if (r.state === "COMMENTED") continue; // skip plain comments
    const existing = latestByUser.get(r.user);
    if (!existing || r.submittedAt > existing.submittedAt) {
      latestByUser.set(r.user, r);
    }
  }

  const approved = [...latestByUser.values()].filter(
    (r) => r.state === "APPROVED"
  );
  const changesRequested = [...latestByUser.values()].filter(
    (r) => r.state === "CHANGES_REQUESTED"
  );

  return (
    <div className="flex items-center gap-1.5">
      {approved.length > 0 && (
        <Badge variant="outline" className="border-green-400 text-green-600 text-xs">
          {approved.length} approved
        </Badge>
      )}
      {changesRequested.length > 0 && (
        <Badge variant="outline" className="border-red-400 text-red-600 text-xs">
          {changesRequested.length} changes requested
        </Badge>
      )}
      {approved.length === 0 && changesRequested.length === 0 && (
        <span className="text-xs text-muted-foreground">Pending review</span>
      )}
    </div>
  );
}
