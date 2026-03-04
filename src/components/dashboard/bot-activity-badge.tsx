"use client";

import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { BotActivity } from "@/lib/github/types";
import { timeAgo } from "@/lib/utils";

interface BotActivityBadgeProps {
  activity: BotActivity;
}

export function BotActivityBadge({ activity }: BotActivityBadgeProps) {
  if (!activity.isActive) return null;

  const typeLabel = {
    commit: "Committed",
    comment: "Commented",
    workflow: "Running",
  }[activity.activityType!];

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Badge variant="outline" className="gap-1 border-violet-400 text-violet-600 text-xs">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-violet-500 animate-pulse" />
          Claude
        </Badge>
      </TooltipTrigger>
      <TooltipContent>
        <p>
          Claude Code: {typeLabel}{" "}
          {activity.lastActivity && timeAgo(activity.lastActivity)}
        </p>
      </TooltipContent>
    </Tooltip>
  );
}
