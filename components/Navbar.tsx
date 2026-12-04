"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";

interface NavbarProps {
  username?: string | null;
  avatarUrl?: string | null;
}

export default function Navbar({ username, avatarUrl }: NavbarProps) {
  const pathname = usePathname();

  const navLink = (href: string, label: string) => {
    const isActive = pathname === href;
    return (
      <Link
        href={href}
        className={`text-sm font-medium transition-colors ${
          isActive
            ? "text-[var(--text-primary)]"
            : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        }`}
      >
        {label}
      </Link>
    );
  };

  return (
    <nav className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[#0d1117]/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
        <Link href="/dashboard" className="flex items-center gap-2">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M2 12h4l2-6 4 12 3-8 2 2h5"
              stroke="#3fb950"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="font-mono-data text-base font-bold text-[var(--text-primary)]">
            GitPulse
          </span>
        </Link>

        <div className="flex items-center gap-6">
          {navLink("/dashboard", "Dashboard")}
          {navLink("/compare", "Compare")}

          <div className="flex items-center gap-3 border-l border-[var(--border-subtle)] pl-6">
            {avatarUrl && (
              <Image
                src={avatarUrl}
                alt={username || "User avatar"}
                width={28}
                height={28}
                className="rounded-full"
              />
            )}
            {username && (
              <span className="font-mono-data hidden text-sm text-[var(--text-muted)] sm:inline">
                @{username}
              </span>
            )}
            <button
              onClick={() => signOut({ callbackUrl: "/" })}
              className="text-sm font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--accent-red)]"
            >
              Sign out
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
