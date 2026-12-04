import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "@/lib/auth/authOptions";
import Navbar from "@/components/Navbar";
import ProfileHeader from "@/components/dashboard/ProfileHeader";
import OverviewStats from "@/components/dashboard/OverviewStats";
import TopLanguages from "@/components/dashboard/TopLanguages";
import RepositoryTable from "@/components/dashboard/RepositoryTable";
import ContributionHeatmap from "@/components/charts/ContributionHeatmap";
import CommitTrendChart from "@/components/charts/CommitTrendChart";
import ActivityBarChart from "@/components/charts/ActivityBarChart";
import RefreshButton from "@/components/dashboard/RefreshButton";
import { GitHubStats } from "@/lib/github/types";
import { getMonthlyCommits, getActivityByDayOfWeek } from "@/lib/github/dataTransformer";

async function getDashboardStats(): Promise<GitHubStats | null> {
  const headersList = await headers();
  const cookie = headersList.get("cookie") || "";
  const host = headersList.get("host") || "";
  const protocol = process.env.NODE_ENV === "development" ? "http" : "https";

  const response = await fetch(`${protocol}://${host}/api/github/stats`, {
    headers: { cookie },
    cache: "no-store",
  });

  if (!response.ok) {
    return null;
  }

  return response.json();
}

export default async function DashboardPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  const stats = await getDashboardStats();

  if (!stats) {
    return (
      <div className="min-h-screen">
        <Navbar
          username={session.user.githubUsername}
          avatarUrl={session.user.image}
        />
        <main className="mx-auto max-w-6xl px-6 py-16 text-center">
          <p className="text-[var(--text-muted)]">
            We couldn&apos;t load your GitHub data right now. This may be due to a GitHub API
            rate limit. Please try refreshing in a few minutes.
          </p>
        </main>
      </div>
    );
  }

  const monthlyCommits = getMonthlyCommits(stats.contributions);
  const weeklyActivity = getActivityByDayOfWeek(stats.contributions);

  return (
    <div className="min-h-screen">
      <Navbar username={session.user.githubUsername} avatarUrl={session.user.image} />

      <main className="mx-auto max-w-6xl space-y-6 px-6 py-8">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-[var(--text-primary)]">Dashboard</h1>
          <RefreshButton />
        </div>

        <ProfileHeader user={stats.user} />

        <OverviewStats stats={stats} />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 lg:col-span-2">
            <h2 className="mb-4 text-base font-semibold text-[var(--text-primary)]">
              Contribution Activity
            </h2>
            <ContributionHeatmap weeks={stats.contributions} />
          </div>
          <TopLanguages languages={stats.languages} />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 lg:col-span-2">
            <h2 className="mb-4 text-base font-semibold text-[var(--text-primary)]">
              Commit Trend (Last 12 Months)
            </h2>
            <CommitTrendChart data={monthlyCommits} />
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6">
            <h2 className="mb-4 text-base font-semibold text-[var(--text-primary)]">
              Activity by Day
            </h2>
            <ActivityBarChart data={weeklyActivity} />
          </div>
        </div>

        <RepositoryTable repos={stats.repos} />
      </main>
    </div>
  );
}
