interface PipelineMomentumChartProps {
  days: string[]
}

const DAY_X_POSITIONS = [16, 112, 208, 304, 400, 496, 592]

export function PipelineMomentumChart({ days }: PipelineMomentumChartProps) {
  return (
    <section className="p-gutter-lg rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-gutter-md">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
        <div>
          <h2 className="font-headline text-title-md">Pipeline Momentum</h2>
          <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Qualified applications (Jade) vs. technical interviews completed (Terracotta)
          </p>
        </div>
        <div className="flex items-center gap-gutter-md font-mono text-label-sm">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-light-primary-container dark:bg-dark-primary" />
            Qualified
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-light-tertiary-container dark:bg-dark-tertiary" />
            Interviewed
          </span>
        </div>
      </div>

      <div className="h-48 w-full">
        <svg viewBox="0 0 640 160" className="w-full h-full" role="img" aria-label="Pipeline momentum chart">
          <line
            x1="0"
            y1="35"
            x2="640"
            y2="35"
            stroke="currentColor"
            className="text-light-outline-variant dark:text-dark-outline-variant"
            strokeDasharray="3 3"
          />
          <line
            x1="0"
            y1="85"
            x2="640"
            y2="85"
            stroke="currentColor"
            className="text-light-outline-variant dark:text-dark-outline-variant"
            strokeDasharray="3 3"
          />
          <line
            x1="0"
            y1="135"
            x2="640"
            y2="135"
            stroke="currentColor"
            className="text-light-outline-variant dark:text-dark-outline-variant"
          />
          <path
            d="M 24 115 L 120 96 L 216 102 L 312 68 L 408 74 L 504 42 L 600 26"
            fill="none"
            stroke="currentColor"
            className="text-light-primary-container dark:text-dark-primary"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M 24 128 L 120 120 L 216 112 L 312 96 L 408 100 L 504 82 L 600 68"
            fill="none"
            stroke="currentColor"
            className="text-light-tertiary-container dark:text-dark-tertiary"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <g className="font-mono text-[11px] fill-current text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {days.map((day, index) => (
              <text key={day} x={DAY_X_POSITIONS[index] ?? 16 + index * 96} y="154">
                {day}
              </text>
            ))}
          </g>
        </svg>
      </div>
    </section>
  )
}
