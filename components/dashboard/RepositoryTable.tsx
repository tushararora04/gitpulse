"use client";

import { useMemo, useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { GitHubRepo } from "@/lib/github/types";
import { getLanguageColor } from "@/lib/github/dataTransformer";
import Card from "@/components/ui/Card";

interface RepositoryTableProps {
  repos: GitHubRepo[];
}

type SortField = "name" | "language" | "stargazers_count" | "forks_count" | "open_issues_count" | "updated_at";
type SortDirection = "asc" | "desc";

const COLUMNS: Array<{ field: SortField; label: string }> = [
  { field: "name", label: "Name" },
  { field: "language", label: "Language" },
  { field: "stargazers_count", label: "Stars" },
  { field: "forks_count", label: "Forks" },
  { field: "open_issues_count", label: "Open Issues" },
  { field: "updated_at", label: "Last Updated" },
];

export default function RepositoryTable({ repos }: RepositoryTableProps) {
  const [search, setSearch] = useState("");
  const [sortField, setSortField] = useState<SortField>("updated_at");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");

  const handleSort = (field: SortField) => {
    if (field === sortField) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection("desc");
    }
  };

  const filteredAndSorted = useMemo(() => {
    const filtered = repos.filter((repo) =>
      repo.name.toLowerCase().includes(search.toLowerCase())
    );

    const sorted = [...filtered].sort((a, b) => {
      let comparison = 0;

      switch (sortField) {
        case "name":
          comparison = a.name.localeCompare(b.name);
          break;
        case "language":
          comparison = (a.language || "").localeCompare(b.language || "");
          break;
        case "stargazers_count":
          comparison = a.stargazers_count - b.stargazers_count;
          break;
        case "forks_count":
          comparison = a.forks_count - b.forks_count;
          break;
        case "open_issues_count":
          comparison = a.open_issues_count - b.open_issues_count;
          break;
        case "updated_at":
          comparison = new Date(a.updated_at).getTime() - new Date(b.updated_at).getTime();
          break;
      }

      return sortDirection === "asc" ? comparison : -comparison;
    });

    return sorted;
  }, [repos, search, sortField, sortDirection]);

  return (
    <Card className="p-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base font-semibold text-[var(--text-primary)]">Repositories</h2>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search repositories..."
          className="w-56 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated-2)] px-3 py-1.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus-visible:outline-2 focus-visible:outline-[var(--accent-blue)]"
        />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--border-subtle)]">
              {COLUMNS.map((col) => (
                <th
                  key={col.field}
                  onClick={() => handleSort(col.field)}
                  className="cursor-pointer select-none px-3 py-2 text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  {col.label}
                  {sortField === col.field && (
                    <span className="ml-1">{sortDirection === "asc" ? "↑" : "↓"}</span>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filteredAndSorted.length === 0 && (
              <tr>
                <td colSpan={6} className="px-3 py-6 text-center text-[var(--text-muted)]">
                  No repositories match your search.
                </td>
              </tr>
            )}
            {filteredAndSorted.map((repo) => (
              <tr
                key={repo.id}
                className="border-b border-[var(--border-subtle)] last:border-0 hover:bg-[var(--bg-elevated-2)]"
              >
                <td className="px-3 py-2.5">
                  <a
                    href={repo.html_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-[var(--accent-blue)] hover:underline"
                  >
                    {repo.name}
                  </a>
                  {repo.description && (
                    <p className="mt-0.5 max-w-xs truncate text-xs text-[var(--text-muted)]">
                      {repo.description}
                    </p>
                  )}
                </td>
                <td className="px-3 py-2.5">
                  {repo.language ? (
                    <span className="flex items-center gap-1.5 text-[var(--text-primary)]">
                      <span
                        className="inline-block h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: getLanguageColor(repo.language) }}
                      />
                      {repo.language}
                    </span>
                  ) : (
                    <span className="text-[var(--text-muted)]">—</span>
                  )}
                </td>
                <td className="font-mono-data px-3 py-2.5 text-[var(--text-primary)]">
                  {repo.stargazers_count.toLocaleString()}
                </td>
                <td className="font-mono-data px-3 py-2.5 text-[var(--text-primary)]">
                  {repo.forks_count.toLocaleString()}
                </td>
                <td className="font-mono-data px-3 py-2.5 text-[var(--text-primary)]">
                  {repo.open_issues_count.toLocaleString()}
                </td>
                <td className="px-3 py-2.5 text-[var(--text-muted)]">
                  {formatDistanceToNow(new Date(repo.updated_at), { addSuffix: true })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
