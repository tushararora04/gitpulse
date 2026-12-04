import { ReactNode } from "react";

interface BadgeProps {
  children: ReactNode;
  variant?: "green" | "blue" | "red" | "neutral";
  className?: string;
}

const VARIANT_STYLES: Record<string, string> = {
  green: "bg-[#0e4429] text-[#3fb950] border-[#1a7f37]",
  blue: "bg-[#0c2d6b] text-[#58a6ff] border-[#1f4a8c]",
  red: "bg-[#3c1618] text-[#f85149] border-[#6e2226]",
  neutral: "bg-[#21262d] text-[var(--text-muted)] border-[var(--border-subtle)]",
};

export default function Badge({ children, variant = "neutral", className = "" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold font-mono-data ${VARIANT_STYLES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
