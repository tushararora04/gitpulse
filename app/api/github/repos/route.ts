import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/authOptions";
import { getCached, setCached } from "@/lib/cache/cacheService";
import { fetchUserRepos } from "@/lib/github/restClient";
import { GitHubApiError, GitHubRepo } from "@/lib/github/types";

type SortOption = "stars" | "updated" | "name" | "size";

function sortRepos(repos: GitHubRepo[], sort: SortOption): GitHubRepo[] {
  const sorted = [...repos];

  switch (sort) {
    case "stars":
      return sorted.sort((a, b) => b.stargazers_count - a.stargazers_count);
    case "name":
      return sorted.sort((a, b) => a.name.localeCompare(b.name));
    case "size":
      return sorted.sort((a, b) => b.size - a.size);
    case "updated":
    default:
      return sorted.sort(
        (a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
      );
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session || !session.user || !session.accessToken || !session.user.githubUsername) {
      return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
    }

    const userId = session.user.id;
    const username = session.user.githubUsername;
    const token = session.accessToken;

    const sortParam = (request.nextUrl.searchParams.get("sort") || "updated") as SortOption;
    const validSorts: SortOption[] = ["stars", "updated", "name", "size"];
    const sort = validSorts.includes(sortParam) ? sortParam : "updated";

    let repos = await getCached<GitHubRepo[]>(userId, "repos");

    if (!repos) {
      repos = await fetchUserRepos(username, token);
      await setCached(userId, "repos", repos, 30);
    }

    const sortedRepos = sortRepos(repos, sort);

    return NextResponse.json(sortedRepos);
  } catch (error) {
    if (error instanceof GitHubApiError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    console.error("Unexpected error in /api/github/repos:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred while fetching repositories." },
      { status: 500 }
    );
  }
}

export const dynamic = "force-dynamic";
