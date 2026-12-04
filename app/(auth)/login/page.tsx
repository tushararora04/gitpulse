import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/authOptions";
import SignInButton from "@/components/SignInButton";

export default async function LoginPage() {
  const session = await auth();

  if (session) {
    redirect("/dashboard");
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <div className="w-full max-w-sm rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-8 text-center">
        <div className="mx-auto mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--bg-elevated-2)]">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M2 12h4l2-6 4 12 3-8 2 2h5"
              stroke="#3fb950"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <h1 className="font-mono-data text-lg font-bold text-[var(--text-primary)]">GitPulse</h1>
        <p className="mt-2 mb-6 text-sm text-[var(--text-muted)]">
          Sign in to view your GitHub analytics
        </p>
        <div className="flex justify-center">
          <SignInButton />
        </div>
      </div>
    </main>
  );
}
