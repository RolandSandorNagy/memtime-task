import { useState, useMemo } from 'react'
import { useInfiniteQuery } from '@tanstack/react-query'
import type { Client, Project } from '../../api/types'
import { getProjects } from '../../api/endpoints'
import ProjectNode from './ProjectNode'
import Loader from '../../components/Loader'
import ErrorMessage from '../../components/ErrorMessage'

const PAGE_SIZE = 3

export default function ClientNode({
  client,
  onSelectTask,
}: {
  client: Client
  onSelectTask: (taskId: number) => void
}) {
  const [open, setOpen] = useState(false)

  const projectsQuery = useInfiniteQuery<Project[], Error>({
    queryKey: ['projects', client.id],
    queryFn: ({ pageParam }) => getProjects(client.id, PAGE_SIZE, Number(pageParam ?? 0)),
    initialPageParam: 0,
    enabled: open, // <- lazy load
    getNextPageParam: (lastPage, allPages) => {
      if (lastPage.length < PAGE_SIZE) return undefined
      return allPages.length * PAGE_SIZE
    },
  })

  const projects = useMemo(
    () => projectsQuery.data?.pages.flat() ?? [],
    [projectsQuery.data]
  )

  return (
    <div className="cardSub">
      <div className="treeItem">
        <button
          className="disclosure"
          onClick={() => setOpen((v) => !v)}
          type="button"
          aria-label={open ? 'Collapse client' : 'Expand client'}
          disabled={projectsQuery.isFetching}
        >
          {open ? '▾' : '▸'}
        </button>
        <strong>{client.name}</strong>
        <span className="badge">Client #{client.id}</span>
      </div>

      {open && (
        <div className="indent">
          {projectsQuery.isLoading && <Loader>Loading projects…</Loader>}

          {projectsQuery.isError && (
            <ErrorMessage error={projectsQuery.error} onRetry={() => projectsQuery.refetch()} />
          )}

          {!projectsQuery.isLoading &&
            !projectsQuery.isError &&
            projects.length === 0 && <div>No projects.</div>}

          {projects.map((p) => (
            <ProjectNode key={p.id} project={p} onSelectTask={onSelectTask} />
          ))}

          <div>
            <button
              className="btn"
              onClick={() => projectsQuery.fetchNextPage()}
              disabled={!projectsQuery.hasNextPage || projectsQuery.isFetchingNextPage}
              type="button"
            >
              {projectsQuery.isFetchingNextPage ? 'Loading…' : 'Load more projects'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
