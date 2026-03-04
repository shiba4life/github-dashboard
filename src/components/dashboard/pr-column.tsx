"use client";

import { PRCard } from "./pr-card";
import { PRDetailPanel } from "./pr-detail-panel";
import type { PullRequestSummary, PRStatusGroup, PRDetail } from "@/lib/github/types";
import { statusGroupLabel, statusGroupColor } from "@/lib/utils";

interface PRColumnProps {
  status: PRStatusGroup;
  prs: PullRequestSummary[];
  expandedPR: number | null;
  onTogglePR: (prNumber: number) => void;
  prDetails: Record<number, PRDetail>;
  detailLoading: Record<number, boolean>;
  detailErrors: Record<number, string>;
}

export function PRColumn({
  status,
  prs,
  expandedPR,
  onTogglePR,
  prDetails,
  detailLoading,
  detailErrors,
}: PRColumnProps) {
  return (
    <div className="flex-1 min-w-[280px]">
      <div className="flex items-center gap-2 mb-3 px-1">
        <h2 className={`text-sm font-semibold ${statusGroupColor(status)}`}>
          {statusGroupLabel(status)}
        </h2>
        <span className="text-xs text-muted-foreground bg-muted rounded-full px-2 py-0.5">
          {prs.length}
        </span>
      </div>
      <div className="space-y-2">
        {prs.map((pr) => (
          <div key={pr.number}>
            <PRCard
              pr={pr}
              isExpanded={expandedPR === pr.number}
              onToggle={() => onTogglePR(pr.number)}
            />
            {expandedPR === pr.number && (
              <PRDetailPanel
                detail={prDetails[pr.number]}
                loading={detailLoading[pr.number] ?? false}
                error={detailErrors[pr.number]}
              />
            )}
          </div>
        ))}
        {prs.length === 0 && (
          <p className="text-xs text-muted-foreground px-1">No PRs</p>
        )}
      </div>
    </div>
  );
}
