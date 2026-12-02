import type { DataEnvelope, OverviewSnapshot } from './models'
import { mockOverview } from './mock'

export interface OperationsProvider {
  getOverview(signal?: AbortSignal): Promise<DataEnvelope<OverviewSnapshot>>
}

export const mockOperationsProvider: OperationsProvider = {
  async getOverview() {
    return mockOverview
  },
}

export const operationsProvider: OperationsProvider = mockOperationsProvider
