"use client";

import { Badge } from "@/components/ui/badge";
import type { BranchStatus as BranchStatusType } from "@/lib/github/types";

interface BranchStatusProps {
  status: BranchStatusType;
}

export function BranchStatus({ status }: BranchStatusProps) {
  const mergeableLabel = {
    clean: "Clean",
    dirty: "Conflicts",
    unstable: "Unstable",
    blocked: "Blocked",
    behind: "Behind",
    unknown: "Unknown",
  }[status.mergeableState] ?? status.mergeableState;

  const mergeableColor = {
    clean: "border-green-400 text-green-600",
    dirty: "border-red-400 text-red-600",
    unstable: "border-yellow-400 text-yellow-600",
    blocked: "border-red-400 text-red-600",
    behind: "border-yellow-400 text-yellow-600",
    unknown: "border-gray-400 text-gray-500",
  }[status.mergeableState] ?? "border-gray-400 text-gray-500";

  return (
    <div className="flex items-center gap-2">
      <Badge variant="outline" className={`text-xs ${mergeableColor}`}>
        {mergeableLabel}
      </Badge>
      {status.behindBy > 0 && (
        <span className="text-xs text-muted-foreground">
          {status.behindBy} behind
        </span>
      )}
    </div>
  );
}
