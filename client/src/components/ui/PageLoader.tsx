export function PageLoader() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="min-h-[40vh] w-full flex flex-col items-center justify-center gap-gutter-md p-gutter-xl text-light-on-surface dark:text-dark-on-surface"
    >
      <svg
        width="40"
        height="40"
        viewBox="0 0 26 26"
        fill="none"
        aria-hidden="true"
        className="motion-safe:animate-pulse"
      >
        <rect
          width="26"
          height="26"
          rx="6"
          className="fill-light-primary-container dark:fill-dark-primary-container"
        />
        <path
          d="M7 8V18M19 8V18M7 13H19"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle cx="19" cy="13" r="2.5" fill="#FFB59A" />
      </svg>

      <div className="flex flex-col items-center gap-1">
        <span className="font-headline text-title-md tracking-tight">HireFlow</span>
        <span className="font-mono text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Loading view...
        </span>
      </div>
    </div>
  )
}
