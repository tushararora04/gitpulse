import { GitHubRepo, LanguageStat, ContributionWeek, ContributionDay, MonthlyCommits } from "./types";
import { fetchRepoLanguages } from "./restClient";

const LANGUAGE_COLORS: Record<string, string> = {
  JavaScript: "#f7df1e",
  TypeScript: "#3178c6",
  Python: "#3572A5",
  Java: "#b07219",
  "C++": "#f34b7d",
  Go: "#00ADD8",
  Rust: "#dea584",
  Ruby: "#701516",
  PHP: "#4F5D95",
  CSS: "#563d7c",
  HTML: "#e34c26",
  Shell: "#89e051",
  default: "#8b8b8b",
};

export function getLanguageColor(language: string): string {
  return LANGUAGE_COLORS[language] || LANGUAGE_COLORS.default;
}

export async function aggregateLanguages(
  repos: GitHubRepo[],
  token: string,
  username: string
): Promise<LanguageStat[]> {
  const topRepos = [...repos]
    .filter((repo) => !repo.fork)
    .sort((a, b) => b.size - a.size)
    .slice(0, 10);

  const byteTotals: Record<string, number> = {};

  const results = await Promise.allSettled(
    topRepos.map((repo) => fetchRepoLanguages(username, repo.name, token))
  );

  for (const result of results) {
    if (result.status === "fulfilled") {
      for (const [language, bytes] of Object.entries(result.value)) {
        byteTotals[language] = (byteTotals[language] || 0) + bytes;
      }
    }
  }

  const totalBytes = Object.values(byteTotals).reduce((sum, b) => sum + b, 0);

  const stats: LanguageStat[] = Object.entries(byteTotals).map(([language, bytes]) => ({
    language,
    bytes,
    percentage: totalBytes > 0 ? Math.round((bytes / totalBytes) * 1000) / 10 : 0,
    color: getLanguageColor(language),
  }));

  return stats.sort((a, b) => b.bytes - a.bytes);
}

function flattenContributionDays(contributions: ContributionWeek[]): ContributionDay[] {
  const days: ContributionDay[] = [];
  for (const week of contributions) {
    for (const day of week.contributionDays) {
      days.push(day);
    }
  }
  return days.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
}

export function calculateStreaks(contributions: ContributionWeek[]): {
  longestStreak: number;
  currentStreak: number;
} {
  const days = flattenContributionDays(contributions);

  let longestStreak = 0;
  let runningStreak = 0;

  for (const day of days) {
    if (day.contributionCount > 0) {
      runningStreak += 1;
      longestStreak = Math.max(longestStreak, runningStreak);
    } else {
      runningStreak = 0;
    }
  }

  let currentStreak = 0;
  for (let i = days.length - 1; i >= 0; i -= 1) {
    const day = days[i];
    const dayDate = new Date(day.date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    dayDate.setHours(0, 0, 0, 0);

    if (dayDate.getTime() > today.getTime()) {
      continue;
    }

    if (day.contributionCount > 0) {
      currentStreak += 1;
    } else {
      if (dayDate.getTime() === today.getTime()) {
        continue;
      }
      break;
    }
  }

  return { longestStreak, currentStreak };
}

const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export function getMostActiveDay(contributions: ContributionWeek[]): string {
  const totalsByDay = new Array(7).fill(0);
  const days = flattenContributionDays(contributions);

  for (const day of days) {
    const dayOfWeek = new Date(day.date).getDay();
    totalsByDay[dayOfWeek] += day.contributionCount;
  }

  let maxIndex = 0;
  for (let i = 1; i < totalsByDay.length; i += 1) {
    if (totalsByDay[i] > totalsByDay[maxIndex]) {
      maxIndex = i;
    }
  }

  return DAY_NAMES[maxIndex];
}

export function getActivityByDayOfWeek(
  contributions: ContributionWeek[]
): Array<{ day: string; commits: number }> {
  const totalsByDay = new Array(7).fill(0);
  const days = flattenContributionDays(contributions);

  for (const day of days) {
    const dayOfWeek = new Date(day.date).getDay();
    totalsByDay[dayOfWeek] += day.contributionCount;
  }

  return DAY_NAMES.map((name, index) => ({
    day: name.slice(0, 3),
    commits: totalsByDay[index],
  }));
}

export function getMonthlyCommits(contributions: ContributionWeek[]): MonthlyCommits[] {
  const days = flattenContributionDays(contributions);
  const monthlyTotals: Record<string, { month: string; commits: number; sortKey: number }> = {};

  const MONTH_NAMES = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  for (const day of days) {
    const date = new Date(day.date);
    const year = date.getFullYear();
    const monthIndex = date.getMonth();
    const key = `${year}-${monthIndex}`;
    const label = `${MONTH_NAMES[monthIndex]} ${year}`;
    const sortKey = year * 12 + monthIndex;

    if (!monthlyTotals[key]) {
      monthlyTotals[key] = { month: label, commits: 0, sortKey };
    }
    monthlyTotals[key].commits += day.contributionCount;
  }

  const sorted = Object.values(monthlyTotals).sort((a, b) => a.sortKey - b.sortKey);
  const lastTwelve = sorted.slice(-12);

  return lastTwelve.map(({ month, commits }) => ({ month, commits }));
}

export function getTotalContributions(contributions: ContributionWeek[]): number {
  const days = flattenContributionDays(contributions);
  return days.reduce((sum, day) => sum + day.contributionCount, 0);
}
