"use client";

import { useState, useCallback } from "react";
import { GitHubStats } from "@/lib/github/types";

interface UseGitHubDataResult {
  stats: GitHubStats | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export function useGitHubData(initialStats: GitHubStats | null = null): UseGitHubDataResult {
  const [stats, setStats] = useState<GitHubStats | null>(initialStats);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      await fetch("/api/github/invalidate-cache", { method: "POST" });
      const response = await fetch("/api/github/stats?refresh=true", { cache: "no-store" });
      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Failed to refresh GitHub data.");
        return;
      }

      setStats(data);
    } catch {
      setError("Network error while refreshing data.");
    } finally {
      setLoading(false);
    }
  }, []);

  return { stats, loading, error, refresh };
}
