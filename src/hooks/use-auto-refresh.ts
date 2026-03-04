"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import type { DashboardData } from "@/lib/github/types";

interface UseAutoRefreshOptions {
  repo: string;
  intervalMs: number;
  enabled?: boolean;
}

export function useAutoRefresh({
  repo,
  intervalMs,
  enabled = true,
}: UseAutoRefreshOptions) {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [secondsUntilRefresh, setSecondsUntilRefresh] = useState(
    Math.floor(intervalMs / 1000)
  );
  const lastFetchRef = useRef<number>(0);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/github/prs?repo=${encodeURIComponent(repo)}`);
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || `HTTP ${res.status}`);
      }
      const json: DashboardData = await res.json();
      setData(json);
      lastFetchRef.current = Date.now();
      setSecondsUntilRefresh(Math.floor(intervalMs / 1000));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, [repo, intervalMs]);

  // Initial fetch
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Countdown timer
  useEffect(() => {
    if (!enabled) return;
    const timer = setInterval(() => {
      const elapsed = Date.now() - lastFetchRef.current;
      const remaining = Math.max(
        0,
        Math.floor((intervalMs - elapsed) / 1000)
      );
      setSecondsUntilRefresh(remaining);

      if (remaining === 0) {
        fetchData();
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [enabled, intervalMs, fetchData]);

  return {
    data,
    loading,
    error,
    secondsUntilRefresh,
    refresh: fetchData,
  };
}
