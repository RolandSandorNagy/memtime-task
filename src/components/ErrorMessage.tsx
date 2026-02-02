import { useEffect, useMemo, useState } from 'react'
import { ApiError } from '../api/apiClient'

function getMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message
  if (error instanceof Error) return error.message
  return 'Something went wrong.'
}

function isRateLimit(error: unknown): boolean {
  return error instanceof ApiError && error.status === 429
}

export default function ErrorMessage({
  error,
  onRetry,
  retryLabel = 'Try again',
}: {
  error: unknown
  onRetry?: () => void
  retryLabel?: string
}) {
  const rateLimit = useMemo(() => isRateLimit(error), [error])
  const [cooldown, setCooldown] = useState(rateLimit ? 60 : 0)

  useEffect(() => {
    if (!rateLimit) {
      setCooldown(0)
      return
    }
    setCooldown(60)
    const t = setInterval(() => {
      setCooldown((c) => {
        if (c <= 1) {
          clearInterval(t)
          return 0
        }
        return c - 1
      })
    }, 1000)
    return () => clearInterval(t)
  }, [rateLimit])

  return (
    <div className="alertError" role="alert">
      {getMessage(error)}
      {onRetry && (
        <>
          {' '}
          <button
            className="btn"
            onClick={onRetry}
            type="button"
            disabled={cooldown > 0}
            title={rateLimit ? 'Rate limit protection' : undefined}
          >
            {cooldown > 0 ? `Wait ${cooldown}s…` : retryLabel}
          </button>
        </>
      )}
    </div>
  )
}
