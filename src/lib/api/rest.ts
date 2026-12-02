import type { DataEnvelope, OverviewSnapshot } from '../data/models'
import type { OperationsProvider } from '../data/provider'

export class ApiError extends Error {
  constructor(public readonly status: number) {
    super(`Operations API request failed (${status})`)
  }
}

export function createRestOperationsProvider(baseUrl: string, fetcher: typeof fetch = fetch): OperationsProvider {
  const base = baseUrl.replace(/\/$/, '')

  return {
    async getOverview(signal?: AbortSignal): Promise<DataEnvelope<OverviewSnapshot>> {
      const response = await fetcher(`${base}/v1/operations/overview`, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal,
      })
      if (!response.ok) throw new ApiError(response.status)
      return response.json() as Promise<DataEnvelope<OverviewSnapshot>>
    },
  }
}
