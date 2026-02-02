import { useMemo } from 'react'
import { useInfiniteQuery } from '@tanstack/react-query'
import type { Client } from '../../api/types'
import { getClients } from '../../api/endpoints'
import ClientNode from './ClientNode'
import Loader from '../../components/Loader'
import ErrorMessage from '../../components/ErrorMessage'

const PAGE_SIZE = 3

export default function ClientTree({
  onSelectTask,
}: {
  onSelectTask: (taskId: number) => void
}) {
  const clientsQuery = useInfiniteQuery<Client[], Error>({
    queryKey: ['clients'],
    queryFn: ({ pageParam }) => getClients(PAGE_SIZE, Number(pageParam ?? 0)),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      // If we got a full page, assume there might be more
      if (lastPage.length < PAGE_SIZE) return undefined
      return allPages.length * PAGE_SIZE
    },
  })

  const clients = useMemo(
    () => clientsQuery.data?.pages.flat() ?? [],
    [clientsQuery.data]
  )

  return (
    <div className="card">
      <div className="row" style={{ marginBottom: 10 }}>
        <h2>Clients</h2>
        <span className="badge">Tip: click a task to prefill the time entry form</span>
      </div>

      {clientsQuery.isLoading && <Loader>Loading clients…</Loader>}

      {clientsQuery.isError && <ErrorMessage error={clientsQuery.error} onRetry={() => clientsQuery.refetch()} />}

      {!clientsQuery.isLoading && !clientsQuery.isError && clients.length === 0 && (
        <div>No clients found.</div>
      )}

      <div className="grid" style={{ gap: 8 }}>
        {clients.map((c) => (
          <ClientNode key={c.id} client={c} onSelectTask={onSelectTask} />
        ))}
      </div>

      <div style={{ marginTop: 12 }}>
        <button
          className="btn"
          onClick={() => clientsQuery.fetchNextPage()}
          disabled={!clientsQuery.hasNextPage || clientsQuery.isFetchingNextPage || clientsQuery.isFetching}
          type="button"
        >
          {clientsQuery.isFetchingNextPage ? 'Loading…' : 'Load more clients'}
        </button>
      </div>

      <p className="help" style={{ marginTop: 12 }}>
        The tree lazy-loads Projects/Tasks on expand to stay within the 15 req/min API limit.
      </p>
    </div>
  )
}
