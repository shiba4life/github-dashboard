"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CIStatusBadge } from "./ci-status-badge";
import { BotActivityBadge } from "./bot-activity-badge";
import type { PullRequestSummary } from "@/lib/github/types";
import { timeAgo } from "@/lib/utils";

interface PRCardProps {
  pr: PullRequestSummary;
  isExpanded: boolean;
  onToggle: () => void;
}

export function PRCard({ pr, isExpanded, onToggle }: PRCardProps) {
  return (
    <Card
      className={`cursor-pointer transition-colors hover:bg-accent/50 ${
        isExpanded ? "ring-2 ring-primary/20" : ""
      }`}
      onClick={onToggle}
    >
      <CardContent className="p-3 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <a
              href={pr.htmlUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-medium hover:underline leading-tight"
              onClick={(e) => e.stopPropagation()}
            >
              {pr.title}
            </a>
            <p className="text-xs text-muted-foreground mt-0.5">
              #{pr.number} by {pr.author} &middot; {timeAgo(pr.updatedAt)}
            </p>
          </div>
        </div>

        {pr.labels.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {pr.labels.slice(0, 4).map((label) => (
              <Badge
                key={label.name}
                variant="secondary"
                className="text-[10px] px-1.5 py-0"
                style={{
                  backgroundColor: `#${label.color}20`,
                  color: `#${label.color}`,
                  borderColor: `#${label.color}40`,
                }}
              >
                {label.name}
              </Badge>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CIStatusBadge ci={pr.ci} />
            <BotActivityBadge activity={pr.botActivity} />
          </div>
          {pr.commentCount > 0 && (
            <span className="text-xs text-muted-foreground">
              {pr.commentCount} comments
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
