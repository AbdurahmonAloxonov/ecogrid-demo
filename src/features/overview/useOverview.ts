import { useEffect, useState } from 'react'
import type { DataEnvelope, OverviewSnapshot } from '../../lib/data/models'
import { operationsProvider } from '../../lib/data/provider'

export function useOverview() {
  const [snapshot, setSnapshot] = useState<DataEnvelope<OverviewSnapshot> | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    operationsProvider.getOverview(controller.signal).then((result) => {
      if (!controller.signal.aborted) setSnapshot(result)
    }).catch(() => {
      if (!controller.signal.aborted) setError('Operational preview could not be loaded.')
    })
    return () => controller.abort()
  }, [])

  return { snapshot, error }
}
