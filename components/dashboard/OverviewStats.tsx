import StatCard from "@/components/ui/StatCard";
import { GitHubStats } from "@/lib/github/types";

interface OverviewStatsProps {
  stats: GitHubStats;
}

export default function OverviewStats({ stats }: OverviewStatsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard
        title="Total Commits (Last Year)"
        value={stats.totalCommitsLastYear.toLocaleString()}
        subtitle="Contributions counted by GitHub"
      />
      <StatCard
        title="Longest Streak"
        value={`${stats.longestStreak}d`}
        subtitle="Consecutive days with activity"
      />
      <StatCard
        title="Current Streak"
        value={`${stats.currentStreak}d`}
        subtitle="Keep it going"
      />
      <StatCard
        title="Most Active Day"
        value={stats.mostActiveDay}
        subtitle="Day of the week with most commits"
      />
    </div>
  );
}
