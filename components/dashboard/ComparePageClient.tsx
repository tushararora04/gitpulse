"use client";

import { useState } from "react";
import ComparePanel from "@/components/dashboard/ComparePanel";
import LanguageChart from "@/components/charts/LanguageChart";
import CommitTrendChart from "@/components/charts/CommitTrendChart";
import Card from "@/components/ui/Card";
import { GitHubStats, CompareResult } from "@/lib/github/types";
import { getMonthlyCommits } from "@/lib/github/dataTransformer";

interface ComparePageClientProps {
  currentUserStats: GitHubStats;
}

export default function ComparePageClient({ currentUserStats }: ComparePageClientProps) {
  const [compareResult, setCompareResult] = useState<CompareResult | null>(null);

  const currentMonthlyCommits = getMonthlyCommits(currentUserStats.contributions);

  return (
    <div className="space-y-6">
      <ComparePanel currentUserStats={currentUserStats} onCompareLoaded={setCompareResult} />

      {compareResult && (
        <>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card className="p-6">
              <h2 className="mb-1 text-base font-semibold text-[var(--text-primary)]">
                Your Languages
              </h2>
              <p className="mb-4 font-mono-data text-xs text-[var(--text-muted)]">
                @{currentUserStats.user.login}
              </p>
              <LanguageChart languages={currentUserStats.languages} />
            </Card>
            <Card className="p-6">
              <h2 className="mb-1 text-base font-semibold text-[var(--text-primary)]">
                Their Languages
              </h2>
              <p className="mb-4 font-mono-data text-xs text-[var(--text-muted)]">
                @{compareResult.profile.login}
              </p>
              <LanguageChart languages={compareResult.languages} />
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card className="p-6">
              <h2 className="mb-1 text-base font-semibold text-[var(--text-primary)]">
                Your Commit Trend
              </h2>
              <p className="mb-4 font-mono-data text-xs text-[var(--text-muted)]">
                @{currentUserStats.user.login}
              </p>
              <CommitTrendChart data={currentMonthlyCommits} />
            </Card>
            <Card className="p-6">
              <h2 className="mb-1 text-base font-semibold text-[var(--text-primary)]">
                Their Commit Trend
              </h2>
              <p className="mb-4 font-mono-data text-xs text-[var(--text-muted)]">
                @{compareResult.profile.login}
              </p>
              <CommitTrendChart data={compareResult.monthlyCommits} />
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
