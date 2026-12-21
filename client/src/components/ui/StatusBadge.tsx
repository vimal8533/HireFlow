import type { AccentTone } from '../../types/dashboard'

interface StatusBadgeProps {
  label: string
  tone?: AccentTone
  variant?: 'text' | 'pill'
}

export function StatusBadge({ label, tone = 'primary', variant = 'text' }: StatusBadgeProps) {
  const toneClass =
    tone === 'primary'
      ? 'text-light-primary dark:text-dark-primary'
      : 'text-light-tertiary dark:text-dark-tertiary'

  if (variant === 'pill') {
    return (
      <span
        className={`font-mono text-label-sm px-2 py-0.5 rounded whitespace-nowrap shrink-0 bg-light-surface-container dark:bg-dark-surface-container ${toneClass}`}
      >
        {label}
      </span>
    )
  }

  return <span className={`font-mono text-label-sm whitespace-nowrap shrink-0 ${toneClass}`}>{label}</span>
}
