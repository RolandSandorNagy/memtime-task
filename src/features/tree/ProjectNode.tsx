import { useState, useMemo } from 'react'
import { useInfiniteQuery } from '@tanstack/react-query'
import type { Project, Task } from '../../api/types'
import { getTasks } from '../../api/endpoints'
import Loader from '../../components/Loader'
import ErrorMessage from '../../components/ErrorMessage'

const PAGE_SIZE = 2

export default function ProjectNode({
  project,
  onSelectTask,
}: {
  project: Project
  onSelectTask: (taskId: number) => void
}) {
  const [open, setOpen] = useState(false)

  const tasksQuery = useInfiniteQuery<Task[], Error>({
    queryKey: ['tasks', project.id],
    queryFn: ({ pageParam }) => getTasks(project.id, PAGE_SIZE, Number(pageParam ?? 0)),
    initialPageParam: 0,
    enabled: open,
    getNextPageParam: (lastPage, allPages) => {
      if (lastPage.length < PAGE_SIZE) return undefined
      return allPages.length * PAGE_SIZE
    },
  })

  const tasks = useMemo(() => tasksQuery.data?.pages.flat() ?? [], [tasksQuery.data])

  return (
    <div style={{ borderLeft: '2px solid var(--border)', paddingLeft: 10 }}>
      <div className="treeItem">
        <button
          className="disclosure"
          onClick={() => setOpen((v) => !v)}
          type="button"
          aria-label={open ? 'Collapse project' : 'Expand project'}
          disabled={tasksQuery.isFetching}
        >
          {open ? '▾' : '▸'}
        </button>
        <span>{project.name}</span>
        <span className="badge">Project #{project.id}</span>
      </div>

      {open && (
        <div className="indent" style={{ marginTop: 6, gap: 6 }}>
          {tasksQuery.isLoading && <Loader>Loading tasks…</Loader>}

          {tasksQuery.isError && (
            <ErrorMessage error={tasksQuery.error} onRetry={() => tasksQuery.refetch()} />
          )}

          {!tasksQuery.isLoading && !tasksQuery.isError && tasks.length === 0 && (
            <div>No tasks.</div>
          )}

          {tasks.map((t) => (
            <div key={t.id} className="treeItem" style={{ paddingLeft: 10 }}>
              <span className="muted">└─</span>
              <button
                onClick={() => onSelectTask(t.id)}
                className="btnGhost"
                type="button"
                title="Select this task for time entries"
              >
                {t.name}
              </button>
              <span className="badge">#{t.id}</span>
            </div>
          ))}

          <div>
            <button
              className="btn"
              onClick={() => tasksQuery.fetchNextPage()}
              disabled={!tasksQuery.hasNextPage || tasksQuery.isFetchingNextPage}
              type="button"
            >
              {tasksQuery.isFetchingNextPage ? 'Loading…' : 'Load more tasks'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
