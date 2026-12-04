export interface GitHubUser {
  login: string;
  name: string | null;
  avatar_url: string;
  bio: string | null;
  public_repos: number;
  followers: number;
  following: number;
  created_at: string;
  location: string | null;
  company: string | null;
  blog: string | null;
}

export interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  updated_at: string;
  html_url: string;
  fork: boolean;
  size: number;
}

export interface LanguageStat {
  language: string;
  bytes: number;
  percentage: number;
  color: string;
}

export interface CommitActivity {
  week: number;
  total: number;
  days: number[];
}

export interface ContributionDay {
  date: string;
  contributionCount: number;
}

export interface ContributionWeek {
  contributionDays: ContributionDay[];
}

export interface GitHubStats {
  user: GitHubUser;
  repos: GitHubRepo[];
  languages: LanguageStat[];
  commitActivity: CommitActivity[];
  totalCommitsLastYear: number;
  topLanguage: string;
  mostActiveDay: string;
  longestStreak: number;
  currentStreak: number;
  contributions: ContributionWeek[];
}

export interface MonthlyCommits {
  month: string;
  commits: number;
}

export interface CompareResult {
  profile: GitHubUser;
  repos: GitHubRepo[];
  languages: LanguageStat[];
  contributions: ContributionWeek[];
  streaks: {
    longestStreak: number;
    currentStreak: number;
  };
  totalCommitsLastYear: number;
  monthlyCommits: MonthlyCommits[];
}

export class GitHubApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "GitHubApiError";
    this.status = status;
  }
}
