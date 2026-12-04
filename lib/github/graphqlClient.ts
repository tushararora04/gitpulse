import { ContributionWeek, GitHubApiError } from "./types";

const GITHUB_GRAPHQL_URL = "https://api.github.com/graphql";

const CONTRIBUTIONS_QUERY = `
  query($username: String!) {
    user(login: $username) {
      contributionsCollection {
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              date
              contributionCount
            }
          }
        }
      }
    }
  }
`;

interface GraphQLContributionDay {
  date: string;
  contributionCount: number;
}

interface GraphQLContributionWeek {
  contributionDays: GraphQLContributionDay[];
}

interface GraphQLResponse {
  data?: {
    user: {
      contributionsCollection: {
        contributionCalendar: {
          totalContributions: number;
          weeks: GraphQLContributionWeek[];
        };
      } | null;
    } | null;
  };
  errors?: Array<{ message: string }>;
}

export async function fetchContributionData(
  username: string,
  token: string
): Promise<ContributionWeek[]> {
  const response = await fetch(GITHUB_GRAPHQL_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      query: CONTRIBUTIONS_QUERY,
      variables: { username },
    }),
    cache: "no-store",
  });

  if (response.status === 403) {
    const remaining = response.headers.get("X-RateLimit-Remaining");
    if (remaining === "0") {
      throw new GitHubApiError(
        "GitHub GraphQL API rate limit exceeded while fetching contribution data.",
        429
      );
    }
    throw new GitHubApiError("GitHub GraphQL API forbidden.", 403);
  }

  if (!response.ok) {
    throw new GitHubApiError(
      `GitHub GraphQL request failed with status ${response.status}.`,
      response.status
    );
  }

  const json: GraphQLResponse = await response.json();

  if (json.errors && json.errors.length > 0) {
    const notFound = json.errors.some((err) =>
      err.message.toLowerCase().includes("could not resolve to a user")
    );
    if (notFound) {
      throw new GitHubApiError(`GitHub user "${username}" not found.`, 404);
    }
    throw new GitHubApiError(
      `GitHub GraphQL error: ${json.errors.map((e) => e.message).join("; ")}`,
      500
    );
  }

  const calendar = json.data?.user?.contributionsCollection?.contributionCalendar;
  if (!calendar) {
    throw new GitHubApiError(`GitHub user "${username}" not found.`, 404);
  }

  return calendar.weeks.map((week) => ({
    contributionDays: week.contributionDays.map((day) => ({
      date: day.date,
      contributionCount: day.contributionCount,
    })),
  }));
}
