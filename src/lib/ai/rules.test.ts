import { beforeEach, describe, expect, it } from 'vitest'
import { answerOperations } from './rules'
import { batchesSeed, collectionsSeed, facilitiesSeed, maintenanceSeed, movementsSeed, productsSeed, vehiclesSeed, workersSeed } from '../data/operations'
import { dailyMetrics, productInventory } from '../data/operationsSelectors'
import { useOperationsStore } from '../store/operations'

beforeEach(() => useOperationsStore.setState({ vehicles: vehiclesSeed, workers: workersSeed, collections: collectionsSeed, facilities: facilitiesSeed, batches: batchesSeed, products: productsSeed, movements: movementsSeed, maintenance: maintenanceSeed, workerEdits: {}, tracking: null }))

describe('rule-based operations copilot', () => {
  it('uses changed collection and inventory records rather than fixed numbers', () => {
    const state = useOperationsStore.getState()
    const before = answerOperations('How much waste was collected today?', state)
    const record = state.collections.find((item) => item.date === '2026-12-02' && item.status === 'completed')!
    state.editCollection(record.id, { weightTonnes: record.weightTonnes + 2, volumeM3: record.volumeM3, status: 'completed' })
    const updated = useOperationsStore.getState()
    const after = answerOperations('How much waste was collected today?', updated)
    expect(after.summary).not.toBe(before.summary)
    expect(after.summary).toContain(dailyMetrics(updated).collectedTonnes.toFixed(1))
    const product = updated.products[0]!
    const stock = productInventory(updated, product.id)
    updated.addMovement({ date: '2026-12-02', productId: product.id, kind: 'receipt', quantityTonnes: 3, reference: 'Test' })
    expect(answerOperations('Show product inventory', useOperationsStore.getState()).summary).toContain((updated.products.reduce((sum, item) => sum + productInventory(useOperationsStore.getState(), item.id), 0)).toFixed(1))
    expect(productInventory(useOperationsStore.getState(), product.id)).toBeCloseTo(stock + 3)
  })

  it('uses transparent maintenance, capacity, anomaly and seven-day rules', () => {
    const state = useOperationsStore.getState()
    const maintenance = answerOperations('Which vehicles require maintenance?', state)
    expect(maintenance.table?.rows.map((row) => row.cells[0])).toEqual(['EG-029', 'EG-030'])
    expect(maintenance.table?.rows[0]?.href).toBe('/admin/map?vehicle=EG-029')
    const capacity = answerOperations('Which facilities are operating near capacity?', state)
    expect(capacity.summary).toContain('80%')
    const anomalies = answerOperations('Show operational anomalies', state)
    expect(anomalies.note).toContain('Rules:')
    const weekly = answerOperations('Compare recycling performance over the last seven days', state)
    expect(weekly.chart).toHaveLength(7)
    expect(weekly.table?.rows).toHaveLength(7)
  })

  it('handles unsupported questions without invented answers', () => {
    const answer = answerOperations('What is the weather in Samarkand?', useOperationsStore.getState())
    expect(answer.supported).toBe(false)
    expect(answer.table).toBeUndefined()
  })
})
