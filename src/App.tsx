import { useState } from 'react'
import ClientTree from './features/tree/ClientTree'
import TimeEntriesTable from './features/timeEntries/TimeEntriesTable'
import TimeEntryForm from './features/timeEntries/TimeEntryForm'

export default function App() {
  const [tab, setTab] = useState<'tree' | 'time'>('tree')
  const [selectedTaskId, setSelectedTaskId] = useState<number | null>(null)
  const [selectedEntryId, setSelectedEntryId] = useState<number | null>(null)

  return (
    <div className="container">
      <div className="header">
        <div>
          <h1>Memtime – Interview Task</h1>
          <div className="subtitle">Clients → Projects → Tasks, plus time entry CRUD (rate-limit friendly).</div>
        </div>

        <div className="tabs" role="tablist" aria-label="Main navigation">
          <button
            className="tabBtn"
            onClick={() => setTab('tree')}
            aria-selected={tab === 'tree'}
            role="tab"
            type="button"
          >
            Structure
          </button>
          <button
            className="tabBtn"
            onClick={() => setTab('time')}
            aria-selected={tab === 'time'}
            role="tab"
            type="button"
          >
            Time entries
          </button>
        </div>
      </div>

      {tab === 'tree' ? (
        <ClientTree
          onSelectTask={(taskId) => {
            setSelectedTaskId(taskId)
            setSelectedEntryId(null)
            setTab('time')
          }}
        />
      ) : (
        <div className="grid">
          <TimeEntryForm
            selectedTaskId={selectedTaskId}
            selectedEntryId={selectedEntryId}
            onSaved={() => setSelectedEntryId(null)}
            onDeleted={() => setSelectedEntryId(null)}
          />
          <TimeEntriesTable
            selectedTaskId={selectedTaskId}
            onSelectEntry={(id) => {
              setSelectedEntryId(id)
              // keep selection in place; form will load the entry
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
            onClearTaskFilter={() => setSelectedTaskId(null)}
          />
        </div>
      )}
    </div>
  )
}
