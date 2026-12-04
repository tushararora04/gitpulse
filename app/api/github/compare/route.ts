import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/authOptions";
import { getCached, setCached } from "@/lib/cache/cacheService";
import { fetchUserProfile, fetchUserRepos } from "@/lib/github/restClient";
import { fetchContributionData } from "@/lib/github/graphqlClient";
import {
  aggregateLanguages,
  calculateStreaks,
  getMonthlyCommits,
  getTotalContributions,
} from "@/lib/github/dataTransformer";
import { GitHubApiError, CompareResult } from "@/lib/github/types";

const GITHUB_USERNAME_PATTERN = /^[a-zA-Z0-9-]{1,39}$/;

export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session || !session.user || !session.accessToken) {
      return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
    }

    const userId = session.user.id;
    const token = session.accessToken;
    const targetUsername = request.nextUrl.searchParams.get("username");

    if (!targetUsername || targetUsername.trim().length === 0) {
      return NextResponse.json(
        { error: "A GitHub username is required to compare." },
        { status: 400 }
      );
    }

    if (!GITHUB_USERNAME_PATTERN.test(targetUsername)) {
      return NextResponse.json(
        {
          error:
            "Invalid GitHub username. Usernames may only contain letters, numbers, and hyphens.",
        },
        { status: 400 }
      );
    }

    const cacheKey = `compare-${targetUsername.toLowerCase()}`;
    const cached = await getCached<CompareResult>(userId, cacheKey);
    if (cached) {
      return NextResponse.json(cached);
    }

    let profile;
    try {
      profile = await fetchUserProfile(targetUsername, token);
    } catch (error) {
      if (error instanceof GitHubApiError && error.status === 404) {
        return NextResponse.json(
          { error: `GitHub user "${targetUsername}" does not exist.` },
          { status: 404 }
        );
      }
      throw error;
    }

    const [repos, contributions] = await Promise.all([
      fetchUserRepos(targetUsername, token),
      fetchContributionData(targetUsername, token),
    ]);

    const languages = await aggregateLanguages(repos, token, targetUsername);
    const streaks = calculateStreaks(contributions);
    const totalCommitsLastYear = getTotalContributions(contributions);
    const monthlyCommits = getMonthlyCommits(contributions);

    const result: CompareResult = {
      profile,
      repos,
      languages,
      contributions,
      streaks,
      totalCommitsLastYear,
      monthlyCommits,
    };

    await setCached(userId, cacheKey, result, 30);

    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof GitHubApiError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    console.error("Unexpected error in /api/github/compare:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred while comparing profiles." },
      { status: 500 }
    );
  }
}

export const dynamic = "force-dynamic";
