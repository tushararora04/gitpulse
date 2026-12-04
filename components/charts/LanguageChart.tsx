"use client";

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { LanguageStat } from "@/lib/github/types";

interface LanguageChartProps {
  languages: LanguageStat[];
}

function formatBytes(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }
  if (bytes >= 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${bytes} B`;
}

interface TooltipPayloadItem {
  payload: LanguageStat;
}

function CustomTooltip({ active, payload }: { active?: boolean; payload?: TooltipPayloadItem[] }) {
  if (!active || !payload || payload.length === 0) return null;
  const stat = payload[0].payload;

  return (
    <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated-2)] px-3 py-2 shadow-lg">
      <p className="font-mono-data text-sm font-semibold text-[var(--text-primary)]">
        {stat.language}
      </p>
      <p className="font-mono-data text-xs text-[var(--text-muted)]">
        {formatBytes(stat.bytes)} · {stat.percentage}%
      </p>
    </div>
  );
}

export default function LanguageChart({ languages }: LanguageChartProps) {
  if (!languages || languages.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-[var(--text-muted)]">
        No language data available yet.
      </div>
    );
  }

  const topLanguages = languages.slice(0, 8);

  return (
    <div>
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie
            data={topLanguages}
            dataKey="bytes"
            nameKey="language"
            innerRadius={60}
            outerRadius={100}
            paddingAngle={1}
            strokeWidth={0}
          >
            {topLanguages.map((entry) => (
              <Cell key={entry.language} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
        </PieChart>
      </ResponsiveContainer>

      <ul className="mt-4 space-y-2">
        {topLanguages.map((lang) => (
          <li key={lang.language} className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-2">
              <span
                className="inline-block h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: lang.color }}
              />
              <span className="text-[var(--text-primary)]">{lang.language}</span>
            </span>
            <span className="font-mono-data text-[var(--text-muted)]">{lang.percentage}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
