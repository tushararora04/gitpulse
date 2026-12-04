"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { MonthlyCommits } from "@/lib/github/types";

interface CommitTrendChartProps {
  data: MonthlyCommits[];
}

interface TooltipPayloadItem {
  value: number;
  payload: MonthlyCommits;
}

function CustomTooltip({ active, payload }: { active?: boolean; payload?: TooltipPayloadItem[] }) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0].payload;

  return (
    <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated-2)] px-3 py-2 shadow-lg">
      <p className="font-mono-data text-sm font-semibold text-[var(--text-primary)]">
        {point.month}
      </p>
      <p className="font-mono-data text-xs text-[var(--accent-green)]">
        {point.commits} contributions
      </p>
    </div>
  );
}

export default function CommitTrendChart({ data }: CommitTrendChartProps) {
  if (!data || data.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-[var(--text-muted)]">
        No commit trend data available yet.
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={260}>
      <AreaChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="commitGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3fb950" stopOpacity={0.45} />
            <stop offset="100%" stopColor="#3fb950" stopOpacity={0.03} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#21262d" vertical={false} />
        <XAxis
          dataKey="month"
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
        <Area
          type="monotone"
          dataKey="commits"
          stroke="#3fb950"
          strokeWidth={2}
          fill="url(#commitGradient)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
