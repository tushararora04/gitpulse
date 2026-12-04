"use client";

import { useState, FormEvent } from "react";
import Image from "next/image";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { GitHubStats, CompareResult } from "@/lib/github/types";

interface ComparePanelProps {
  currentUserStats: GitHubStats;
  onCompareLoaded?: (result: CompareResult | null) => void;
}

interface ComparisonRow {
  label: string;
  currentValue: number;
  targetValue: number;
  format?: (value: number) => string;
}

export default function ComparePanel({ currentUserStats, onCompareLoaded }: ComparePanelProps) {
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CompareResult | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = username.trim();

    if (!trimmed) {
      setError("Enter a GitHub username to compare.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/github/compare?username=${encodeURIComponent(trimmed)}`);
      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Something went wrong while comparing profiles.");
        setResult(null);
        onCompareLoaded?.(null);
        return;
      }

      setResult(data);
      onCompareLoaded?.(data);
    } catch {
      setError("Network error. Please try again.");
      setResult(null);
      onCompareLoaded?.(null);
    } finally {
      setLoading(false);
    }
  };

  const currentTotalStars = currentUserStats.repos.reduce(
    (sum, repo) => sum + repo.stargazers_count,
    0
  );

  const rows: ComparisonRow[] | null = result
    ? [
        {
          label: "Public Repos",
          currentValue: currentUserStats.user.public_repos,
          targetValue: result.profile.public_repos,
        },
        {
          label: "Total Stars",
          currentValue: currentTotalStars,
          targetValue: result.repos.reduce((sum, repo) => sum + repo.stargazers_count, 0),
        },
        {
          label: "Followers",
          currentValue: currentUserStats.user.followers,
          targetValue: result.profile.followers,
        },
        {
          label: "Longest Streak",
          currentValue: currentUserStats.longestStreak,
          targetValue: result.streaks.longestStreak,
          format: (v) => `${v}d`,
        },
        {
          label: "Commits (Last Year)",
          currentValue: currentUserStats.totalCommitsLastYear,
          targetValue: result.totalCommitsLastYear,
        },
      ]
    : null;

  return (
    <Card className="p-6">
      <h2 className="mb-1 text-base font-semibold text-[var(--text-primary)]">
        Compare Developers
      </h2>
      <p className="mb-4 text-xs text-[var(--text-muted)]">
        Enter any public GitHub username to see how you stack up
      </p>

      <form onSubmit={handleSubmit} className="flex gap-3">
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="e.g. torvalds"
          className="flex-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated-2)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus-visible:outline-2 focus-visible:outline-[var(--accent-blue)]"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-md bg-[var(--accent-green)] px-4 py-2 text-sm font-semibold text-[#0d1117] transition-colors hover:bg-[var(--accent-green-dim)] disabled:opacity-50"
        >
          {loading ? "Comparing..." : "Compare"}
        </button>
      </form>

      {error && <p className="mt-3 text-sm text-[var(--accent-red)]">{error}</p>}

      {loading && (
        <div className="mt-6 grid grid-cols-2 gap-6">
          <Skeleton className="h-40" />
          <Skeleton className="h-40" />
        </div>
      )}

      {!loading && result && rows && (
        <div className="mt-6">
          <div className="mb-4 grid grid-cols-2 gap-6">
            <div className="flex flex-col items-center text-center">
              <Image
                src={currentUserStats.user.avatar_url}
                alt={currentUserStats.user.login}
                width={56}
                height={56}
                className="rounded-full"
              />
              <p className="font-mono-data mt-2 text-sm font-semibold text-[var(--text-primary)]">
                @{currentUserStats.user.login}
              </p>
              <p className="text-xs text-[var(--text-muted)]">You</p>
            </div>
            <div className="flex flex-col items-center text-center">
              <Image
                src={result.profile.avatar_url}
                alt={result.profile.login}
                width={56}
                height={56}
                className="rounded-full"
              />
              <p className="font-mono-data mt-2 text-sm font-semibold text-[var(--text-primary)]">
                @{result.profile.login}
              </p>
              <p className="text-xs text-[var(--text-muted)]">Opponent</p>
            </div>
          </div>

          <div className="space-y-2">
            {rows.map((row) => {
              const currentWins = row.currentValue > row.targetValue;
              const targetWins = row.targetValue > row.currentValue;
              const format = row.format || ((v: number) => v.toLocaleString());

              return (
                <div
                  key={row.label}
                  className="grid grid-cols-3 items-center gap-2 rounded-md border border-[var(--border-subtle)] px-3 py-2"
                >
                  <div className="flex items-center justify-start gap-2">
                    <span className="font-mono-data text-sm text-[var(--text-primary)]">
                      {format(row.currentValue)}
                    </span>
                    {currentWins && <Badge variant="green">Win</Badge>}
                  </div>
                  <div className="text-center text-xs uppercase tracking-wide text-[var(--text-muted)]">
                    {row.label}
                  </div>
                  <div className="flex items-center justify-end gap-2">
                    {targetWins && <Badge variant="green">Win</Badge>}
                    <span className="font-mono-data text-sm text-[var(--text-primary)]">
                      {format(row.targetValue)}
                    </span>
                  </div>
                </div>
              );
            })}

            <div className="grid grid-cols-3 items-center gap-2 rounded-md border border-[var(--border-subtle)] px-3 py-2">
              <div className="font-mono-data text-sm text-[var(--text-primary)]">
                {currentUserStats.topLanguage}
              </div>
              <div className="text-center text-xs uppercase tracking-wide text-[var(--text-muted)]">
                Top Language
              </div>
              <div className="font-mono-data text-right text-sm text-[var(--text-primary)]">
                {result.languages.length > 0 ? result.languages[0].language : "N/A"}
              </div>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
