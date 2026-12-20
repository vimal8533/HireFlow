import type { Requisition } from '../../types/dashboard'
import { RequisitionCard } from './RequisitionCard'

interface RequisitionsSectionProps {
  requisitions: Requisition[]
  filterQuery: string
  onFilterChange: (value: string) => void
}

export function RequisitionsSection({
  requisitions,
  filterQuery,
  onFilterChange,
}: RequisitionsSectionProps) {
  const normalizedQuery = filterQuery.trim().toLowerCase()
  const filtered = requisitions.filter(
    (req) =>
      req.title.toLowerCase().includes(normalizedQuery) ||
      req.locationAndStack.toLowerCase().includes(normalizedQuery),
  )

  return (
    <section className="flex flex-col gap-gutter-md">
      <div className="flex items-center justify-between gap-gutter-md">
        <h2 className="font-headline text-title-md">Active Requisitions</h2>
        <label htmlFor="roleFilter" className="sr-only">
          Filter roles
        </label>
        <input
          id="roleFilter"
          type="text"
          value={filterQuery}
          onChange={(e) => onFilterChange(e.target.value)}
          placeholder="Filter roles..."
          className="px-3 py-1 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm w-48 focus:border-light-primary dark:focus:border-dark-primary focus:ring-0"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="p-gutter-lg rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          No requisitions match &ldquo;{filterQuery}&rdquo;.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          {filtered.map((req) => (
            <RequisitionCard key={req.id} requisition={req} />
          ))}
        </div>
      )}
    </section>
  )
}
