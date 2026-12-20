interface ToastProps {
  message: string | null
}

export function Toast({ message }: ToastProps) {
  if (!message) {
    return null
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 px-gutter-lg py-gutter-sm rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant text-body-sm text-light-on-surface dark:text-dark-on-surface shadow-sm"
    >
      {message}
    </div>
  )
}
