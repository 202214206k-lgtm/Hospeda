interface SkeletonProps {
  /** Size and shape, e.g. "h-[20px] w-2/3" or "aspect-[4/3] w-full". */
  className?: string;
}

/**
 * Loading placeholder. It is hidden from assistive tech; the container that
 * holds the skeletons should set aria-busy="true".
 */
export function Skeleton({ className = '' }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-md bg-light-surface-container-high ${className}`}
    />
  );
}
