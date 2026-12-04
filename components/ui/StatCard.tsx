import { ReactNode } from "react";
import Card from "./Card";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: ReactNode;
  trend?: number;
}

export default function StatCard({ title, value, subtitle, icon, trend }: StatCardProps) {
  const hasTrend = typeof trend === "number";
  const isPositive = hasTrend && trend! >= 0;

  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <span className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
          {title}
        </span>
        {icon && <span className="text-[var(--text-muted)]">{icon}</span>}
      </div>

      <div className="mt-3 flex items-baseline gap-2">
        <span className="font-mono-data text-3xl font-bold text-[var(--text-primary)]">
          {value}
        </span>
        {hasTrend && (
          <span
            className={`font-mono-data flex items-center gap-0.5 text-xs font-semibold ${
              isPositive ? "text-[var(--accent-green)]" : "text-[var(--accent-red)]"
            }`}
          >
            {isPositive ? "▲" : "▼"} {Math.abs(trend!)}%
          </span>
        )}
      </div>

      {subtitle && <p className="mt-1 text-sm text-[var(--text-muted)]">{subtitle}</p>}
    </Card>
  );
}
