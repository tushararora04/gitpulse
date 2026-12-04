import { GitHubUser, GitHubRepo, CommitActivity, GitHubApiError } from "./types";

const GITHUB_API_BASE = "https://api.github.com";

function buildHeaders(token: string): HeadersInit {
  return {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
}

async function handleResponseErrors(response: Response, context: string): Promise<void> {
  if (response.ok) return;

  if (response.status === 404) {
    throw new GitHubApiError(`GitHub resource not found while ${context}.`, 404);
  }

  if (response.status === 403) {
    const remaining = response.headers.get("X-RateLimit-Remaining");
    if (remaining === "0") {
      const resetHeader = response.headers.get("X-RateLimit-Reset");
      const resetDate = resetHeader
        ? new Date(parseInt(resetHeader, 10) * 1000).toLocaleTimeString()
        : "shortly";
      throw new GitHubApiError(
        `GitHub API rate limit exceeded while ${context}. Limit resets at ${resetDate}.`,
        429
      );
    }
    throw new GitHubApiError(`GitHub API forbidden while ${context}.`, 403);
  }

  throw new GitHubApiError(
    `GitHub API request failed while ${context} with status ${response.status}.`,
    response.status
  );
}

function parseLinkHeader(linkHeader: string | null): Record<string, string> {
  const links: Record<string, string> = {};
  if (!linkHeader) return links;

  const parts = linkHeader.split(",");
  for (const part of parts) {
    const section = part.split(";");
    if (section.length < 2) continue;
    const url = section[0].trim().replace(/^</, "").replace(/>$/, "");
    const relMatch = section[1].match(/rel="(.+)"/);
    if (relMatch) {
      links[relMatch[1]] = url;
    }
  }
  return links;
}

export async function fetchUserProfile(
  username: string,
  token: string
): Promise<GitHubUser> {
  const response = await fetch(`${GITHUB_API_BASE}/users/${username}`, {
    headers: buildHeaders(token),
    cache: "no-store",
  });

  await handleResponseErrors(response, `fetching profile for ${username}`);

  const data = await response.json();

  return {
    login: data.login,
    name: data.name,
    avatar_url: data.avatar_url,
    bio: data.bio,
    public_repos: data.public_repos,
    followers: data.followers,
    following: data.following,
    created_at: data.created_at,
    location: data.location,
    company: data.company,
    blog: data.blog,
  };
}

export async function fetchUserRepos(
  username: string,
  token: string
): Promise<GitHubRepo[]> {
  const repos: GitHubRepo[] = [];
  let url: string | null = `${GITHUB_API_BASE}/users/${username}/repos?per_page=100&sort=updated`;
  let page = 0;
  const MAX_PAGES = 5;

  while (url && page < MAX_PAGES) {
    const response = await fetch(url, {
      headers: buildHeaders(token),
      cache: "no-store",
    });

    await handleResponseErrors(response, `fetching repos for ${username}`);

    const remaining = response.headers.get("X-RateLimit-Remaining");
    const data = await response.json();

    for (const repo of data) {
      repos.push({
        id: repo.id,
        name: repo.name,
        full_name: repo.full_name,
        description: repo.description,
        language: repo.language,
        stargazers_count: repo.stargazers_count,
        forks_count: repo.forks_count,
        open_issues_count: repo.open_issues_count,
        updated_at: repo.updated_at,
        html_url: repo.html_url,
        fork: repo.fork,
        size: repo.size,
      });
    }

    page += 1;

    if (remaining !== null && parseInt(remaining, 10) < 100) {
      break;
    }

    const links = parseLinkHeader(response.headers.get("Link"));
    url = links.next || null;
  }

  return repos;
}

export async function fetchRepoLanguages(
  owner: string,
  repo: string,
  token: string
): Promise<Record<string, number>> {
  const response = await fetch(`${GITHUB_API_BASE}/repos/${owner}/${repo}/languages`, {
    headers: buildHeaders(token),
    cache: "no-store",
  });

  await handleResponseErrors(response, `fetching languages for ${owner}/${repo}`);

  return response.json();
}

export async function fetchCommitActivity(
  owner: string,
  repo: string,
  token: string
): Promise<CommitActivity[]> {
  const response = await fetch(
    `${GITHUB_API_BASE}/repos/${owner}/${repo}/stats/commit_activity`,
    {
      headers: buildHeaders(token),
      cache: "no-store",
    }
  );

  if (response.status === 202) {
    return [];
  }

  await handleResponseErrors(response, `fetching commit activity for ${owner}/${repo}`);

  const data = await response.json();
  if (!Array.isArray(data)) return [];

  return data.map((entry: { week: number; total: number; days: number[] }) => ({
    week: entry.week,
    total: entry.total,
    days: entry.days,
  }));
}
