"use client";

import { useState, useCallback } from "react";
import type { PRDetail } from "@/lib/github/types";

export function usePRDetail(repo: string) {
  const [details, setDetails] = useState<Record<number, PRDetail>>({});
  const [loading, setLoading] = useState<Record<number, boolean>>({});
  const [errors, setErrors] = useState<Record<number, string>>({});

  const fetchDetail = useCallback(
    async (prNumber: number) => {
      // Skip if already loaded
      if (details[prNumber]) return;

      setLoading((prev) => ({ ...prev, [prNumber]: true }));
      setErrors((prev) => {
        const next = { ...prev };
        delete next[prNumber];
        return next;
      });

      try {
        const res = await fetch(
          `/api/github/pr-detail?repo=${encodeURIComponent(repo)}&number=${prNumber}`
        );
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body.error || `HTTP ${res.status}`);
        }
        const detail: PRDetail = await res.json();
        setDetails((prev) => ({ ...prev, [prNumber]: detail }));
      } catch (err) {
        setErrors((prev) => ({
          ...prev,
          [prNumber]: err instanceof Error ? err.message : "Unknown error",
        }));
      } finally {
        setLoading((prev) => ({ ...prev, [prNumber]: false }));
      }
    },
    [repo, details]
  );

  const clearDetail = useCallback((prNumber: number) => {
    setDetails((prev) => {
      const next = { ...prev };
      delete next[prNumber];
      return next;
    });
  }, []);

  return { details, loading, errors, fetchDetail, clearDetail };
}
