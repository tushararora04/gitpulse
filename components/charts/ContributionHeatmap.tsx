"use client";

import { useMemo, useState } from "react";
import CalendarHeatmap from "react-calendar-heatmap";
import "react-calendar-heatmap/dist/styles.css";
import { ContributionWeek } from "@/lib/github/types";

interface ContributionHeatmapProps {
  weeks: ContributionWeek[];
}

interface HeatmapValue {
  date: string;
  count: number;
}

interface TooltipState {
  x: number;
  y: number;
  date: string;
  count: number;
}

function classForValue(value: HeatmapValue | undefined): string {
  if (!value || value.count === 0) return "color-empty";
  if (value.count >= 10) return "color-scale-4";
  if (value.count >= 4) return "color-scale-3";
  if (value.count >= 1) return "color-scale-2";
  return "color-empty";
}

export default function ContributionHeatmap({ weeks }: ContributionHeatmapProps) {
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);

  const values: HeatmapValue[] = useMemo(() => {
    const days: HeatmapValue[] = [];
    for (const week of weeks) {
      for (const day of week.contributionDays) {
        days.push({ date: day.date, count: day.contributionCount });
      }
    }
    return days;
  }, [weeks]);

  const totalContributions = useMemo(
    () => values.reduce((sum, v) => sum + v.count, 0),
    [values]
  );

  if (!weeks || weeks.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center text-sm text-[var(--text-muted)]">
        No contribution data available yet.
      </div>
    );
  }

  const endDate = values.length > 0 ? new Date(values[values.length - 1].date) : new Date();
  const startDate = values.length > 0 ? new Date(values[0].date) : new Date();

  return (
    <div>
      <p className="mb-3 text-sm text-[var(--text-muted)]">
        <span className="font-mono-data font-semibold text-[var(--text-primary)]">
          {totalContributions}
        </span>{" "}
        contributions in the last year
      </p>

      <div className="relative overflow-x-auto">
        <CalendarHeatmap
          startDate={startDate}
          endDate={endDate}
          values={values}
          classForValue={(value) => classForValue(value as HeatmapValue | undefined)}
          showWeekdayLabels
          gutterSize={2}
          onMouseOver={(event, value) => {
            if (!value) return;
            const target = event.currentTarget as SVGRectElement;
            const rect = target.getBoundingClientRect();
            setTooltip({
              x: rect.left,
              y: rect.top - 8,
              date: (value as HeatmapValue).date,
              count: (value as HeatmapValue).count,
            });
          }}
          onMouseLeave={() => setTooltip(null)}
        />

        {tooltip && (
          <div
            className="heatmap-tooltip"
            style={{ left: tooltip.x, top: tooltip.y - 36 }}
          >
            {tooltip.count} contribution{tooltip.count === 1 ? "" : "s"} on{" "}
            {new Date(tooltip.date).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </div>
        )}
      </div>

      <div className="mt-3 flex items-center justify-end gap-1.5 text-xs text-[var(--text-muted)]">
        <span>Less</span>
        <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: "#161b22" }} />
        <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: "#0e4429" }} />
        <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: "#006d32" }} />
        <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: "#26a641" }} />
        <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: "#39d353" }} />
        <span>More</span>
      </div>
    </div>
  );
}
