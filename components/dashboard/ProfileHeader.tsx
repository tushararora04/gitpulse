import Image from "next/image";
import { GitHubUser } from "@/lib/github/types";
import Card from "@/components/ui/Card";

interface ProfileHeaderProps {
  user: GitHubUser;
}

export default function ProfileHeader({ user }: ProfileHeaderProps) {
  return (
    <Card className="p-6">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-5">
          <Image
            src={user.avatar_url}
            alt={user.login}
            width={72}
            height={72}
            className="rounded-full border border-[var(--border-subtle)]"
          />
          <div>
            <h1 className="text-xl font-bold text-[var(--text-primary)]">
              {user.name || user.login}
            </h1>
            <a
              href={`https://github.com/${user.login}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono-data text-sm text-[var(--accent-blue)] hover:underline"
            >
              @{user.login}
            </a>
            {user.bio && (
              <p className="mt-2 max-w-md text-sm text-[var(--text-muted)]">{user.bio}</p>
            )}
            {user.location && (
              <p className="mt-1 text-xs text-[var(--text-muted)]">📍 {user.location}</p>
            )}
          </div>
        </div>

        <div className="flex gap-6">
          <div className="text-center">
            <p className="font-mono-data text-2xl font-bold text-[var(--text-primary)]">
              {user.public_repos}
            </p>
            <p className="text-xs uppercase tracking-wide text-[var(--text-muted)]">Repos</p>
          </div>
          <div className="text-center">
            <p className="font-mono-data text-2xl font-bold text-[var(--text-primary)]">
              {user.followers}
            </p>
            <p className="text-xs uppercase tracking-wide text-[var(--text-muted)]">Followers</p>
          </div>
          <div className="text-center">
            <p className="font-mono-data text-2xl font-bold text-[var(--text-primary)]">
              {user.following}
            </p>
            <p className="text-xs uppercase tracking-wide text-[var(--text-muted)]">Following</p>
          </div>
        </div>
      </div>
    </Card>
  );
}
