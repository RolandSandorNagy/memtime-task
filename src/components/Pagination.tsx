export default function Pagination({
  canPrev,
  canNext,
  onPrev,
  onNext,
  loading,
  label,
}: {
  canPrev: boolean
  canNext: boolean
  onPrev: () => void
  onNext: () => void
  loading?: boolean
  label?: string
}) {
  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
      {label ? <span className="help">{label}</span> : null}
      <button className="btn" onClick={onPrev} disabled={!canPrev || loading} type="button">
        Prev
      </button>
      <button className="btn" onClick={onNext} disabled={!canNext || loading} type="button">
        Next
      </button>
    </div>
  )
}
