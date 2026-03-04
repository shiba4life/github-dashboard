"use client";

import { useState, useCallback } from "react";
import { PRColumn } from "./pr-column";
import { RepoSelector } from "./repo-selector";
import { RefreshIndicator } from "./refresh-indicator";
import { useAutoRefresh } from "@/hooks/use-auto-refresh";
import { usePRDetail } from "@/hooks/use-pr-detail";
import { config, getRepoFullName } from "@/lib/config";
import type { PRStatusGroup, DashboardData } from "@/lib/github/types";
import { Skeleton } from "@/components/ui/skeleton";

const STATUS_COLUMNS: PRStatusGroup[] = ["open", "draft", "merged", "closed"];

interface PRBoardProps {
  initialData?: DashboardData | null;
}

export function PRBoard({ initialData }: PRBoardProps) {
  const [selectedRepo, setSelectedRepo] = useState(config.defaultRepo);
  const [expandedPR, setExpandedPR] = useState<number | null>(null);

  const { data, loading, error, secondsUntilRefresh, refresh } = useAutoRefresh({
    repo: selectedRepo,
    intervalMs: config.refreshIntervalMs,
  });

  const displayData = data ?? initialData;

  const { details, loading: detailLoading, errors: detailErrors, fetchDetail, clearDetail } =
    usePRDetail(selectedRepo);

  const handleTogglePR = useCallback(
    (prNumber: number) => {
      if (expandedPR === prNumber) {
        setExpandedPR(null);
        clearDetail(prNumber);
      } else {
        setExpandedPR(prNumber);
        fetchDetail(prNumber);
      }
    },
    [expandedPR, fetchDetail, clearDetail]
  );

  const handleRepoChange = useCallback((repo: string) => {
    setSelectedRepo(repo);
    setExpandedPR(null);
  }, []);

  const groupedPRs = STATUS_COLUMNS.reduce(
    (acc, status) => {
      acc[status] = displayData?.prs.filter((pr) => pr.statusGroup === status) ?? [];
      return acc;
    },
    {} as Record<PRStatusGroup, typeof displayData extends null | undefined ? never : NonNullable<typeof displayData>["prs"]>
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <RepoSelector
          repos={config.repos}
          selected={selectedRepo}
          onSelect={handleRepoChange}
        />
        <RefreshIndicator
          secondsUntilRefresh={secondsUntilRefresh}
          loading={loading}
          onRefresh={refresh}
          fetchedAt={displayData?.fetchedAt}
        />
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-3">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      {!displayData && loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {STATUS_COLUMNS.map((status) => (
            <div key={status} className="space-y-2">
              <Skeleton className="h-6 w-20" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {STATUS_COLUMNS.map((status) => (
            <PRColumn
              key={status}
              status={status}
              prs={groupedPRs[status] ?? []}
              expandedPR={expandedPR}
              onTogglePR={handleTogglePR}
              prDetails={details}
              detailLoading={detailLoading}
              detailErrors={detailErrors}
            />
          ))}
        </div>
      )}
    </div>
  );
}
