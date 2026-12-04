"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";

interface ActivityDay {
  day: string;
  commits: number;
}

interface ActivityBarChartProps {
  data: ActivityDay[];
}

interface TooltipPayloadItem {
  value: number;
  payload: ActivityDay;
}

function CustomTooltip({ active, payload }: { active?: boolean; payload?: TooltipPayloadItem[] }) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0].payload;

  return (
    <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated-2)] px-3 py-2 shadow-lg">
      <p className="font-mono-data text-sm font-semibold text-[var(--text-primary)]">
        {point.day}
      </p>
      <p className="font-mono-data text-xs text-[var(--accent-green)]">
        {point.commits} contributions
      </p>
    </div>
  );
}

export default function ActivityBarChart({ data }: ActivityBarChartProps) {
  if (!data || data.length === 0) {
    return (
      <div className="flex h-56 items-center justify-center text-sm text-[var(--text-muted)]">
        No activity data available yet.
      </div>
    );
  }

  const maxCommits = Math.max(...data.map((d) => d.commits));

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#21262d" vertical={false} />
        <XAxis
          dataKey="day"
          tick={{ fill: "#8b949e", fontSize: 11, fontFamily: "JetBrains Mono, monospace" }}
          axisLine={{ stroke: "#30363d" }}
          tickLine={false}
        />
        <YAxis
          tick={{ fill: "#8b949e", fontSize: 11, fontFamily: "JetBrains Mono, monospace" }}
          axisLine={false}
          tickLine={false}
          width={32}
        />
        <Tooltip content={<CustomTooltip />} />
        <Bar dataKey="commits" radius={[4, 4, 0, 0]}>
          {data.map((entry) => (
            <Cell
              key={entry.day}
              fill={entry.commits === maxCommits && maxCommits > 0 ? "#3fb950" : "#30363d"}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
