//TimeEntriesTable.tsx
import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getTimeEntries } from '../../api/endpoints'
import type { TimeEntry } from '../../api/types'
import Pagination from '../../components/Pagination'
import Loader from '../../components/Loader'
import ErrorMessage from '../../components/ErrorMessage'
import { useDeleteTimeEntry } from './useDeleteTimeEntry'

const PAGE_SIZE = 3

function formatDate(iso: string) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleString()
}

function formatDuration(startIso: string, endIso: string) {
  const start = new Date(startIso).getTime()
  const end = new Date(endIso).getTime()
  if (Number.isNaN(start) || Number.isNaN(end) || end < start) return '-'
  const mins = Math.round((end - start) / 60000)
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return h > 0 ? `${h}h ${m}m` : `${m}m`
}

export default function TimeEntriesTable({
  selectedTaskId,
  onSelectEntry,
  onClearTaskFilter,
}: {
  selectedTaskId: number | null
  onSelectEntry: (id: number) => void
  onClearTaskFilter: () => void
}) {
  const [offset, setOffset] = useState(0)

  const deleteMutation = useDeleteTimeEntry()

  const q = useQuery<TimeEntry[], Error>({
    queryKey: ['timeEntries', { offset, limit: PAGE_SIZE }],
    queryFn: () => getTimeEntries(PAGE_SIZE, offset),
    staleTime: 10_000,
  })

  const rowsAll = useMemo(() => q.data ?? [], [q.data])
  const rows = useMemo(
    () => (selectedTaskId ? rowsAll.filter((r) => r.taskId === selectedTaskId) : rowsAll),
    [rowsAll, selectedTaskId]
  )

  const canPrev = offset > 0
  // no total in API -> heuristic: if got a full page, there might be more
  const canNext = rowsAll.length === PAGE_SIZE

  return (
    <div className="card">
      <div className="row">
        <div style={{ display: 'grid', gap: 4 }}>
          <h2>Time Entries</h2>
          {selectedTaskId && (
            <div className="help">
              Filter: Task #{selectedTaskId}{' '}
              <button className="btnGhost" onClick={onClearTaskFilter} disabled={q.isFetching} type="button">
                Clear
              </button>
            </div>
          )}
        </div>

        <Pagination
          canPrev={canPrev}
          canNext={canNext}
          onPrev={() => setOffset((o) => Math.max(0, o - PAGE_SIZE))}
          onNext={() => setOffset((o) => o + PAGE_SIZE)}
          loading={q.isFetching}
          label={undefined}
        />
      </div>

      {q.isLoading && <Loader>Loading time entries…</Loader>}

      {q.isError && <ErrorMessage error={q.error} onRetry={() => q.refetch()} />}

      {!q.isLoading && !q.isError && rowsAll.length === 0 && (
        <div style={{ marginTop: 10 }}>No time entries yet.</div>
      )}

      {!q.isLoading && !q.isError && rowsAll.length > 0 && rows.length === 0 && selectedTaskId && (
        <div style={{ marginTop: 10 }}>
          No entries for Task #{selectedTaskId} on this page. Try next/prev (the API doesn't support server-side task filtering).
        </div>
      )}

      {!q.isLoading && !q.isError && rows.length > 0 && (
        <div className="tableWrap" style={{ marginTop: 10 }}>
          <table>
            <thead>
              <tr>
                {['ID', 'Task ID', 'Comment', 'Start', 'End', 'Created At', 'Duration', ''].map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((e) => (
                <tr key={e.id} className="dataRow" onClick={() => onSelectEntry(e.id)} title="Click to load into the form for update">
                  <td>{e.id}</td>
                  <td>{e.taskId}</td>
                  <td style={{ maxWidth: 420 }}>
                    <span title={e.comment} style={{ display: 'inline-block', maxWidth: 420, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {e.comment}
                    </span>
                  </td>
                  <td>{formatDate(e.start)}</td>
                  <td>{formatDate(e.end)}</td>
                  <td>{formatDate(e.createdAt)}</td>
                  <td>{formatDuration(e.start, e.end)}</td>
                  <td>
                    <button
                      className="btn btnDanger"
                      onClick={(ev) => {
                        ev.stopPropagation()
                        if (confirm('Delete this entry?')) {
                          deleteMutation.mutate(e.id)
                        }
                      }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="help" style={{ marginTop: 10 }}>
        Page offset: {offset} (limit {PAGE_SIZE})
      </div>
    </div>
  )
}
