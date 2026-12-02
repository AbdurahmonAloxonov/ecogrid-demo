import type { DataEnvelope, OverviewSnapshot } from '../data/models'
import type { OperationsProvider } from '../data/provider'
import type { TrackingSnapshot } from '../data/tracking'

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

export interface TrackingRestProvider {
  getSnapshot(signal?: AbortSignal): Promise<TrackingSnapshot>
}

export function createRestTrackingProvider(baseUrl: string, fetcher: typeof fetch = fetch): TrackingRestProvider {
  const base = baseUrl.replace(/\/$/, '')
  return {
    async getSnapshot(signal?: AbortSignal) {
      const response = await fetcher(`${base}/v1/tracking/snapshot`, { method: 'GET', headers: { Accept: 'application/json' }, signal })
      if (!response.ok) throw new ApiError(response.status)
      return response.json() as Promise<TrackingSnapshot>
    },
  }
}
