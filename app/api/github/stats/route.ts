import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/authOptions";
import { getCached, setCached } from "@/lib/cache/cacheService";
import { fetchUserProfile, fetchUserRepos } from "@/lib/github/restClient";
import { fetchContributionData } from "@/lib/github/graphqlClient";
import {
  aggregateLanguages,
  calculateStreaks,
  getMostActiveDay,
  getTotalContributions,
} from "@/lib/github/dataTransformer";
import { GitHubApiError, GitHubStats } from "@/lib/github/types";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session || !session.user || !session.accessToken || !session.user.githubUsername) {
      return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
    }

    const userId = session.user.id;
    const username = session.user.githubUsername;
    const token = session.accessToken;

    const forceRefresh = request.nextUrl.searchParams.get("refresh") === "true";

    if (!forceRefresh) {
      const cached = await getCached<GitHubStats>(userId, "stats");
      if (cached) {
        return NextResponse.json(cached);
      }
    }

    const [profile, repos, contributions] = await Promise.all([
      fetchUserProfile(username, token),
      fetchUserRepos(username, token),
      fetchContributionData(username, token),
    ]);

    const languages = await aggregateLanguages(repos, token, username);
    const { longestStreak, currentStreak } = calculateStreaks(contributions);
    const mostActiveDay = getMostActiveDay(contributions);
    const totalCommitsLastYear = getTotalContributions(contributions);

    const stats: GitHubStats = {
      user: profile,
      repos,
      languages,
      commitActivity: [],
      totalCommitsLastYear,
      topLanguage: languages.length > 0 ? languages[0].language : "N/A",
      mostActiveDay,
      longestStreak,
      currentStreak,
      contributions,
    };

    await setCached(userId, "stats", stats, 60);

    return NextResponse.json(stats);
  } catch (error) {
    if (error instanceof GitHubApiError) {
      if (error.status === 429) {
        return NextResponse.json({ error: error.message }, { status: 429 });
      }
      if (error.status === 404) {
        return NextResponse.json({ error: error.message }, { status: 404 });
      }
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    console.error("Unexpected error in /api/github/stats:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred while fetching GitHub stats." },
      { status: 500 }
    );
  }
}

export const dynamic = "force-dynamic";
