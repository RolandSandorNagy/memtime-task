import type { ReactNode } from 'react'

export default function Loader({ children }: { children?: ReactNode }) {
  return (
    <div className="loader" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <span>{children ?? 'Loading…'}</span>
    </div>
  )
}
