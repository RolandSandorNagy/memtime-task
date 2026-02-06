import { useEffect, useMemo, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createTimeEntry, getTimeEntryById, updateTimeEntry } from '../../api/endpoints'
import { useDeleteTimeEntry } from './useDeleteTimeEntry'


type Mode = 'create' | 'update'

function toIsoOrEmpty(dtLocal: string) {
  if (!dtLocal) return ''
  const d = new Date(dtLocal)
  if (Number.isNaN(d.getTime())) return ''
  return d.toISOString()
}

function isoToLocalInput(iso: string) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  // datetime-local expects "YYYY-MM-DDTHH:mm"
  const pad = (n: number) => String(n).padStart(2, '0')
  const yyyy = d.getFullYear()
  const mm = pad(d.getMonth() + 1)
  const dd = pad(d.getDate())
  const hh = pad(d.getHours())
  const mi = pad(d.getMinutes())
  return `${yyyy}-${mm}-${dd}T${hh}:${mi}`
}

function durationPreview(startLocal: string, endLocal: string) {
  const s = new Date(startLocal).getTime()
  const e = new Date(endLocal).getTime()
  if (Number.isNaN(s) || Number.isNaN(e) || e <= s) return ''
  const mins = Math.round((e - s) / 60000)
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return h > 0 ? `${h}h ${m}m` : `${m}m`
}

function friendlySaveError(e: unknown, mode: Mode) {
  // If endpoints.ts throws Error(message) only, we may only have message text.
  const msg = e instanceof Error ? e.message : 'Save failed.'

  // Heuristics based on known API errors + your observation:
  // - 404 on create is most likely "task not found"
  // - 404 on update could be "time entry not found"
  if (msg.includes('404')) {
    return mode === 'create'
      ? 'Task not found. Please choose an existing task from the Structure tree (or verify the Task ID).'
      : 'Time entry not found (it may not belong to this API key).'
  }

  // Rate limit
  if (msg.includes('429') || msg.toLowerCase().includes('rate limit')) {
    return 'Rate limit exceeded (15 requests / minute). Please wait a moment and try again.'
  }

  // Invalid JSON / validation
  if (msg.toLowerCase().includes('invalid json')) {
    return 'Invalid request body. Please check the required fields.'
  }

  return msg
}

export default function TimeEntryForm({
  selectedTaskId,
  selectedEntryId,
  onSaved,
  onDeleted,
}: {
  selectedTaskId: number | null
  selectedEntryId: number | null
  onSaved: () => void
  onDeleted: () => void
}) {
  const qc = useQueryClient()

  const [mode, setMode] = useState<Mode>('create')
  const [entryId, setEntryId] = useState('')

  const [taskId, setTaskId] = useState('')
  const [comment, setComment] = useState('')
  const [startLocal, setStartLocal] = useState('')
  const [endLocal, setEndLocal] = useState('')

  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const loadMutation = useMutation({
    mutationFn: async (idFromCaller?: number) => {
      const id = Number(idFromCaller ?? entryId)
      if (!Number.isFinite(id) || id < 0) throw new Error('Please enter a valid Time Entry ID.')
      return getTimeEntryById(id)
    },
    onSuccess: (data) => {
      setError(null)
      setMessage(`Loaded time entry #${data.id}`)
      setTaskId(String(data.taskId))
      setComment(data.comment)
      setStartLocal(isoToLocalInput(data.start))
      setEndLocal(isoToLocalInput(data.end))
    },
    onError: (e: unknown) => {
      setMessage(null)
      setError(e instanceof Error ? e.message : 'Failed to load time entry.')
    },
  })

  useEffect(() => {
    if (selectedTaskId) setTaskId(String(selectedTaskId))
  }, [selectedTaskId])

  useEffect(() => {
    if (!selectedEntryId) return
    setMode('update')
    setEntryId(String(selectedEntryId))
    loadMutation.mutate(selectedEntryId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedEntryId])

  const saveMutation = useMutation({
    mutationFn: async () => {
      setMessage(null)
      setError(null)

      const taskIdNum = Number(taskId)
      if (!Number.isFinite(taskIdNum) || taskIdNum <= 0) throw new Error('taskId must be a positive number.')
      if (!comment.trim()) throw new Error('comment is required.')
      if (!startLocal || !endLocal) throw new Error('start and end are required.')

      const startIso = toIsoOrEmpty(startLocal)
      const endIso = toIsoOrEmpty(endLocal)
      if (!startIso || !endIso) throw new Error('start/end must be valid dates.')

      const s = new Date(startIso).getTime()
      const e = new Date(endIso).getTime()
      if (e <= s) throw new Error('end must be after start.')

      const payload = { taskId: taskIdNum, comment: comment.trim(), start: startIso, end: endIso }

      if (mode === 'create') {
        return createTimeEntry(payload)
      }

      const id = Number(entryId)
      if (!Number.isFinite(id) || id <= 0) throw new Error('Please enter a valid Time Entry ID for update.')
      return updateTimeEntry(id, payload)
    },
    onSuccess: (data) => {
      setError(null)
      setMessage(mode === 'create' ? `Created time entry #${data.id}` : `Updated time entry #${data.id}`)
      // refresh list
      qc.invalidateQueries({ queryKey: ['timeEntries'] })
      // optional: in create mode, set the entryId so update is easy
      if (mode === 'create') setEntryId(String(data.id))
      onSaved()
    },
    onError: (e: unknown) => {
      setMessage(null)
      setError(friendlySaveError(e, mode))
    },
  })

  const deleteMutation = useDeleteTimeEntry()

  const duration = useMemo(() => durationPreview(startLocal, endLocal), [startLocal, endLocal])

  const busy = loadMutation.isPending || saveMutation.isPending || deleteMutation.isPending

  return (
    <div className="card">
      <div className="row" style={{ alignItems: 'flex-start' }}>
        <div>
          <h2>Create / Update Time Entry</h2>
          <div className="help" style={{ marginTop: 4 }}>
            Fill the form, then create or update. Click a row in the table to load it for editing.
          </div>
        </div>

        <div style={{ display: 'flex', gap: 6 }}>
          <button className={mode === 'create' ? 'btn btnPrimary' : 'btn'} onClick={() => setMode('create')} disabled={busy} type="button">
            Create
          </button>
          <button className={mode === 'update' ? 'btn btnPrimary' : 'btn'} onClick={() => setMode('update')} disabled={busy} type="button">
            Update
          </button>
        </div>
      </div>

      <div className="grid" style={{ marginTop: 12 }}>
        <div className="label">
          <div>Time Entry ID <span className="muted">(only for Update / Load)</span></div>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              className="input"
              value={entryId}
              onChange={(e) => setEntryId(e.target.value)}
              placeholder="e.g. 12"
            />
            <button className="btn" onClick={() => loadMutation.mutate(undefined)} disabled={busy || !entryId.trim()} type="button">
              {loadMutation.isPending ? 'Loading…' : 'Load'}
            </button>
          </div>
          <div className="help">Tip: load by ID, or just click a row in the table.</div>
        </div>

        <label className="label">
          <span>Task ID*</span>
          <input className="input" value={taskId} onChange={(e) => setTaskId(e.target.value)} placeholder="e.g. 1" />
          <div className="help">Tip: pick a task from the Structure tree to auto-fill this.</div>
        </label>

        <label className="label">
          <span>Comment*</span>
          <textarea className="textarea" value={comment} onChange={(e) => setComment(e.target.value)} rows={3} placeholder="What did you work on?" />
        </label>

        <div className="grid2">
          <label className="label">
            <span>Start*</span>
            <input className="input" type="datetime-local" value={startLocal} onChange={(e) => setStartLocal(e.target.value)} />
          </label>

          <label className="label">
            <span>End*</span>
            <input className="input" type="datetime-local" value={endLocal} onChange={(e) => setEndLocal(e.target.value)} />
          </label>
        </div>

        {duration && <div className="help">Duration preview: <strong>{duration}</strong></div>}

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button className="btn btnPrimary" onClick={() => saveMutation.mutate()} disabled={busy} type="button">
              {saveMutation.isPending ? 'Saving…' : mode === 'create' ? 'Create time entry' : 'Update time entry'}
            </button>

            <button
              className="btn"
              onClick={() => {
                setTaskId('')
                setComment('')
                setStartLocal('')
                setEndLocal('')
                setMessage(null)
                setError(null)
              }}
              disabled={busy}
              type="button"
            >
              Clear
            </button>
          </div>
          {mode !== 'create' && Number.isFinite(Number(entryId)) && Number(entryId) > 0 ? (
            <button
              className="btn btnDanger"
              onClick={() => {
                const id = Number(entryId)
                if (!Number.isFinite(id) || id <= 0) return

                if (!confirm(`Delete time entry #${id}?`)) return

                setMessage(null)
                setError(null)

                deleteMutation.mutate(id, {
                  onSuccess: (res) => {
                    setError(null)
                    setMessage(res.message)
                    setEntryId('')
                    setMode('create')
                    onDeleted()
                  },
                  onError: (e) => {
                    setMessage(null)
                    setError(e instanceof Error ? e.message : 'Failed to delete time entry.')
                  },
                })
              }}
              disabled={busy}
              type="button"
            >
              {deleteMutation.isPending ? 'Deleting…' : 'Delete Time Entry'}
            </button>
          ) : null}

        </div>

        {message && <div className="alertSuccess">{message}</div>}
        {error && <div className="alertError">{error}</div>}
      </div>
    </div>
  )
}
