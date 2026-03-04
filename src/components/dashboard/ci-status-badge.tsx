"use client";

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { CIStatus } from "@/lib/github/types";

interface CIStatusBadgeProps {
  ci: CIStatus;
}

export function CIStatusBadge({ ci }: CIStatusBadgeProps) {
  if (ci.total === 0) {
    return (
      <span className="text-xs text-muted-foreground">No checks</span>
    );
  }

  const allPassed = ci.passed === ci.total;
  const hasFailed = ci.failed > 0;
  const hasPending = ci.pending > 0;

  let dotColor = "bg-yellow-500"; // pending
  let label = `${ci.pending} pending`;
  if (allPassed) {
    dotColor = "bg-green-500";
    label = "All checks passed";
  } else if (hasFailed) {
    dotColor = "bg-red-500";
    label = `${ci.failed} failed`;
  } else if (hasPending) {
    dotColor = "bg-yellow-500";
    label = `${ci.pending} pending`;
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div className="flex items-center gap-1.5">
          <span className={`inline-block h-2.5 w-2.5 rounded-full ${dotColor}`} />
          <span className="text-xs text-muted-foreground">
            {ci.passed}/{ci.total}
          </span>
        </div>
      </TooltipTrigger>
      <TooltipContent>
        <p>{label}</p>
        {hasFailed && (
          <ul className="mt-1 text-xs">
            {ci.checks
              .filter((c) => c.conclusion === "failure" || c.conclusion === "timed_out")
              .map((c) => (
                <li key={c.id} className="text-red-400">
                  {c.name}
                </li>
              ))}
          </ul>
        )}
      </TooltipContent>
    </Tooltip>
  );
}
