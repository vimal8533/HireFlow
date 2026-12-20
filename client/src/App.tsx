import { ThemeToggle } from './components/ui/ThemeToggle'

const swatches = [
  { name: 'Primary (Jade)', cls: 'bg-light-primary-container dark:bg-dark-primary' },
  { name: 'Tertiary (Terracotta)', cls: 'bg-light-tertiary-container dark:bg-dark-tertiary' },
  { name: 'Success', cls: 'bg-success' },
  { name: 'Warning', cls: 'bg-warning' },
  { name: 'Surface Low', cls: 'bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant' },
  { name: 'Surface High', cls: 'bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant' },
]

export function App() {
  return (
    <main className="min-h-screen p-gutter-lg lg:p-gutter-xl max-w-[960px] mx-auto flex flex-col gap-gutter-lg">
      <header className="flex items-center justify-between border-b border-light-outline-variant dark:border-dark-outline-variant pb-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg">HireFlow Design System</h1>
          <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Temporary preview of original Stitch tokens
          </p>
        </div>
        <ThemeToggle />
      </header>

      <section className="flex flex-col gap-gutter-sm">
        <h2 className="font-headline text-title-md">Color Tokens</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-gutter-md">
          {swatches.map((s) => (
            <div
              key={s.name}
              className="p-gutter-md rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low flex items-center gap-gutter-sm"
            >
              <span className={`w-8 h-8 rounded shrink-0 ${s.cls}`} />
              <span className="text-label-sm">{s.name}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-gutter-sm">
        <h2 className="font-headline text-title-md">Typography</h2>
        <div className="p-gutter-lg rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-2">
          <p className="font-headline text-headline-lg">Headline LG — Red Hat Text</p>
          <p className="font-headline text-headline-md">Headline MD — Red Hat Text</p>
          <p className="font-body text-body-md">Body MD — Instrument Sans</p>
          <p className="font-mono text-mono-sm text-light-primary dark:text-dark-primary">
            Mono SM — Red Hat Mono (248 · +18.4%)
          </p>
        </div>
      </section>

      <section className="flex flex-col gap-gutter-sm">
        <h2 className="font-headline text-title-md">Buttons</h2>
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <button
            type="button"
            className="px-3.5 py-1.5 rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container text-label-lg font-medium flex items-center gap-1.5 transition-opacity duration-state-change ease-state-change hover:opacity-90"
          >
            <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
              add
            </span>
            <span>Primary Action</span>
          </button>
          <button
            type="button"
            className="px-3.5 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
          >
            Secondary Action
          </button>
        </div>
      </section>
    </main>
  )
}

export default App
