import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "@/lib/auth/authOptions";
import Navbar from "@/components/Navbar";
import ComparePageClient from "@/components/dashboard/ComparePageClient";
import { GitHubStats } from "@/lib/github/types";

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

export default async function ComparePage() {
  const session = await auth();

  if (!session) {
    redirect("/login");
  }

  const stats = await getDashboardStats();

  return (
    <div className="min-h-screen">
      <Navbar username={session.user.githubUsername} avatarUrl={session.user.image} />

      <main className="mx-auto max-w-6xl space-y-6 px-6 py-8">
        <h1 className="text-xl font-bold text-[var(--text-primary)]">Compare Developers</h1>

        {stats ? (
          <ComparePageClient currentUserStats={stats} />
        ) : (
          <p className="text-[var(--text-muted)]">
            We couldn&apos;t load your GitHub data right now. Please try again in a few minutes.
          </p>
        )}
      </main>
    </div>
  );
}
