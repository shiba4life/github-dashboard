"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { CIStatusBadge } from "./ci-status-badge";
import { BotActivityBadge } from "./bot-activity-badge";
import { ReviewStatus } from "./review-status";
import { BranchStatus } from "./branch-status";
import type { PRDetail } from "@/lib/github/types";
import { timeAgo } from "@/lib/utils";

interface PRDetailPanelProps {
  detail: PRDetail | undefined;
  loading: boolean;
  error: string | undefined;
}

export function PRDetailPanel({ detail, loading, error }: PRDetailPanelProps) {
  if (loading) {
    return (
      <Card className="mt-2">
        <CardContent className="p-4 space-y-3">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-20 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="mt-2 border-red-200">
        <CardContent className="p-4">
          <p className="text-sm text-red-600">Failed to load: {error}</p>
        </CardContent>
      </Card>
    );
  }

  if (!detail) return null;

  const failingChecks = detail.ci.checks.filter(
    (c) => c.conclusion === "failure" || c.conclusion === "timed_out"
  );

  return (
    <Card className="mt-2">
      <CardContent className="p-4 space-y-4">
        {/* Branch & Merge Status */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <code className="bg-muted px-1.5 py-0.5 rounded">{detail.headRef}</code>
            <span>&rarr;</span>
            <code className="bg-muted px-1.5 py-0.5 rounded">{detail.baseRef}</code>
          </div>
          <BranchStatus status={detail.branchStatus} />
        </div>

        {/* CI Details */}
        <div>
          <h4 className="text-xs font-semibold mb-1.5">CI Status</h4>
          <div className="flex items-center gap-2 mb-2">
            <CIStatusBadge ci={detail.ci} />
            <BotActivityBadge activity={detail.botActivity} />
          </div>
          {failingChecks.length > 0 && (
            <div className="space-y-1">
              {failingChecks.map((check) => (
                <a
                  key={check.id}
                  href={check.htmlUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-xs text-red-600 hover:underline"
                >
                  <span className="inline-block h-2 w-2 rounded-full bg-red-500" />
                  {check.name}
                </a>
              ))}
            </div>
          )}
        </div>

        {/* Reviews */}
        <div>
          <h4 className="text-xs font-semibold mb-1.5">Reviews</h4>
          <ReviewStatus reviews={detail.reviews} />
          {detail.reviews.length > 0 && (
            <div className="mt-2 space-y-1.5">
              {detail.reviews
                .filter((r) => r.state !== "COMMENTED")
                .map((r) => (
                  <div key={r.id} className="flex items-center gap-2 text-xs">
                    <img
                      src={r.userAvatar}
                      alt={r.user}
                      className="h-4 w-4 rounded-full"
                    />
                    <span>{r.user}</span>
                    <Badge
                      variant="outline"
                      className={`text-[10px] ${
                        r.state === "APPROVED"
                          ? "text-green-600 border-green-400"
                          : r.state === "CHANGES_REQUESTED"
                          ? "text-red-600 border-red-400"
                          : "text-gray-500 border-gray-400"
                      }`}
                    >
                      {r.state.replace("_", " ").toLowerCase()}
                    </Badge>
                  </div>
                ))}
            </div>
          )}
        </div>

        {/* Recent Commits */}
        <div>
          <h4 className="text-xs font-semibold mb-1.5">
            Recent Commits ({detail.commits.length})
          </h4>
          <div className="space-y-1.5 max-h-40 overflow-y-auto">
            {detail.commits.slice(-5).map((commit) => (
              <div key={commit.sha} className="flex items-start gap-2 text-xs">
                <code className="text-muted-foreground shrink-0">
                  {commit.sha.slice(0, 7)}
                </code>
                <span className="truncate flex-1">{commit.message.split("\n")[0]}</span>
                {commit.isBot && (
                  <Badge variant="outline" className="text-[10px] border-violet-400 text-violet-600 shrink-0">
                    bot
                  </Badge>
                )}
                <span className="text-muted-foreground shrink-0">
                  {timeAgo(commit.date)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Comments */}
        <div>
          <h4 className="text-xs font-semibold mb-1.5">
            Comments ({detail.comments.length})
          </h4>
          {detail.comments.length === 0 ? (
            <p className="text-xs text-muted-foreground">No comments</p>
          ) : (
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {detail.comments.slice(-5).map((comment) => (
                <div key={comment.id} className="border-l-2 border-muted pl-2">
                  <div className="flex items-center gap-1.5 text-xs">
                    <img
                      src={comment.userAvatar}
                      alt={comment.user}
                      className="h-4 w-4 rounded-full"
                    />
                    <span className="font-medium">{comment.user}</span>
                    {comment.isBot && (
                      <Badge variant="outline" className="text-[10px] border-violet-400 text-violet-600">
                        bot
                      </Badge>
                    )}
                    <span className="text-muted-foreground">
                      {timeAgo(comment.createdAt)}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5 line-clamp-3">
                    {comment.body}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
