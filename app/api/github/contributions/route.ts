import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/authOptions";
import { getCached, setCached } from "@/lib/cache/cacheService";
import { fetchContributionData } from "@/lib/github/graphqlClient";
import { GitHubApiError, ContributionWeek } from "@/lib/github/types";

export async function GET() {
  try {
    const session = await auth();

    if (!session || !session.user || !session.accessToken || !session.user.githubUsername) {
      return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
    }

    const userId = session.user.id;
    const username = session.user.githubUsername;
    const token = session.accessToken;

    let weeks = await getCached<ContributionWeek[]>(userId, "contributions");

    if (!weeks) {
      weeks = await fetchContributionData(username, token);
      await setCached(userId, "contributions", weeks, 60);
    }

    return NextResponse.json(weeks);
  } catch (error) {
    if (error instanceof GitHubApiError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    console.error("Unexpected error in /api/github/contributions:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred while fetching contributions." },
      { status: 500 }
    );
  }
}

export const dynamic = "force-dynamic";
