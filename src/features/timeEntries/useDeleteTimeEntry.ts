// useDeleteTimeEntry.ts
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { deleteTimeEntry } from '../../api/endpoints'

export function useDeleteTimeEntry() {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: async (entryId: number) => {
      if (!Number.isFinite(entryId) || entryId <= 0) {
        throw new Error('entryId must be a positive number.')
      }
      return deleteTimeEntry(entryId) // returns { message: string }
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['timeEntries'] })
    },
  })
}
