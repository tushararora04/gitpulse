import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/authOptions";
import SignInButton from "@/components/SignInButton";

export default async function LandingPage() {
  const session = await auth();

  if (session) {
    redirect("/dashboard");
  }

  return (
    <main className="relative overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #30363d 1px, transparent 1px), linear-gradient(to bottom, #30363d 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
        aria-hidden="true"
      />

      <section className="relative mx-auto flex max-w-3xl flex-col items-center px-6 pt-28 pb-20 text-center">
        <div className="mb-6 flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1 text-xs font-medium text-[var(--text-muted)]">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-green)]" />
          Open source · GitHub OAuth required
        </div>

        <h1 className="font-mono-data text-4xl font-bold leading-tight text-[var(--text-primary)] sm:text-5xl">
          GitPulse
        </h1>
        <p className="mt-3 max-w-xl text-lg text-[var(--text-muted)]">
          Your GitHub activity, beautifully visualized.
        </p>

        <div className="my-10 w-full">
          <svg
            viewBox="0 0 700 140"
            className="w-full"
            role="img"
            aria-label="Animated pulse line representing commit activity"
          >
            <line x1="0" y1="70" x2="700" y2="70" stroke="#21262d" strokeWidth="1" />
            <path
              d="M0,70 L120,70 L150,20 L180,120 L210,70 L320,70 L350,40 L380,100 L410,70 L520,70 L550,10 L580,130 L610,70 L700,70"
              fill="none"
              stroke="#3fb950"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="pulse-draw"
            />
          </svg>
        </div>

        <p className="max-w-xl text-sm text-[var(--text-muted)]">
          Sign in with GitHub to see your language breakdown, commit trends, a year of
          contribution history, repository health at a glance, and how you stack up against any
          other developer on GitHub.
        </p>

        <div className="mt-8">
          <SignInButton />
        </div>
      </section>

      <section className="relative mx-auto grid max-w-4xl grid-cols-1 gap-6 px-6 pb-28 sm:grid-cols-3">
        <FeatureCard
          icon={
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="8" stroke="#3fb950" strokeWidth="1.6" />
              <path d="M12 4a8 8 0 0 1 0 16" stroke="#58a6ff" strokeWidth="1.6" />
            </svg>
          }
          title="Language Analytics"
          description="See exactly which languages you write the most, aggregated by bytes across your largest repositories."
        />
        <FeatureCard
          icon={
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <rect x="3" y="3" width="4" height="4" rx="1" fill="#0e4429" />
              <rect x="9" y="3" width="4" height="4" rx="1" fill="#26a641" />
              <rect x="15" y="3" width="4" height="4" rx="1" fill="#39d353" />
              <rect x="3" y="9" width="4" height="4" rx="1" fill="#26a641" />
              <rect x="9" y="9" width="4" height="4" rx="1" fill="#39d353" />
              <rect x="15" y="9" width="4" height="4" rx="1" fill="#0e4429" />
            </svg>
          }
          title="Contribution Insights"
          description="A full year of contribution history with streaks, your most active day, and monthly commit trends."
        />
        <FeatureCard
          icon={
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <circle cx="8" cy="8" r="3" stroke="#58a6ff" strokeWidth="1.6" />
              <circle cx="16" cy="16" r="3" stroke="#3fb950" strokeWidth="1.6" />
              <path d="M10.5 9.5L13.5 14.5" stroke="#8b949e" strokeWidth="1.6" />
            </svg>
          }
          title="Developer Comparison"
          description="Pit your stats against any public GitHub profile — repos, stars, streaks, and commit volume, head to head."
        />
      </section>
    </main>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5">
      <div className="mb-3">{icon}</div>
      <h3 className="mb-1.5 text-sm font-semibold text-[var(--text-primary)]">{title}</h3>
      <p className="text-sm text-[var(--text-muted)]">{description}</p>
    </div>
  );
}
