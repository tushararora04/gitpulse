interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className = "" }: SkeletonProps) {
  return (
    <div
      className={`skeleton-pulse rounded-md bg-[var(--bg-elevated-2)] ${className}`}
      aria-hidden="true"
    />
  );
}

export default Skeleton;
