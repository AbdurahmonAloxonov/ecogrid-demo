// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Fleet from './Fleet'
import Workforce from './Workforce'
import Collection from './Collection'
import Reports from './Reports'
import Facilities from './Facilities'
import Products from './Products'
import { App } from '../../app/App'
import { batchesSeed, collectionsSeed, facilitiesSeed, maintenanceSeed, movementsSeed, productsSeed, vehiclesSeed, workersSeed } from '../../lib/data/operations'
import { dailyMetrics, fleetViews, productInventory, trendRows, workforceViews } from '../../lib/data/operationsSelectors'
import { projectTracking, useOperationsStore } from '../../lib/store/operations'
import type { TrackingSnapshot } from '../../lib/data/tracking'

beforeEach(() => {
  useOperationsStore.setState({
    vehicles: vehiclesSeed, workers: workersSeed, collections: collectionsSeed, facilities: facilitiesSeed,
    batches: batchesSeed, products: productsSeed, movements: movementsSeed, maintenance: maintenanceSeed,
    workerEdits: {}, tracking: null,
  })
})
afterEach(() => { cleanup(); vi.restoreAllMocks() })

describe('Phase 04 operations', () => {
  it('searches, filters, sorts, paginates and edits fleet records', () => {
    render(<MemoryRouter><Fleet /></MemoryRouter>)
    expect(screen.getByText('EG-001')).toBeTruthy()
    expect(screen.queryByText('EG-011')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Next page' }))
    expect(screen.getByText('EG-011')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Vehicle' }))
    expect(screen.getByText('EG-030')).toBeTruthy()
    fireEvent.change(screen.getByRole('textbox', { name: 'Search vehicle, type or base' }), { target: { value: 'EG-02' } })
    fireEvent.change(screen.getByRole('combobox', { name: 'Filter vehicle status' }), { target: { value: 'maintenance' } })
    expect(screen.getByText('EG-029')).toBeTruthy()
    expect(screen.queryByText('EG-028')).toBeNull()
    fireEvent.click(screen.getByText('EG-029'))
    fireEvent.change(screen.getByRole('textbox', { name: 'Maintenance note' }), { target: { value: 'Demo inspection complete' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add record' }))
    expect(useOperationsStore.getState().maintenance.some((item) => item.vehicleId === 'EG-029' && item.note === 'Demo inspection complete')).toBe(true)
  })

  it('synchronizes map telemetry, worker edits, dashboard metrics and report snapshot', () => {
    const initial = dailyMetrics(useOperationsStore.getState())
    const telemetry: TrackingSnapshot = {
      simulated: true, timeSeconds: 90, zones: [], events: [],
      vehicles: [{ id: 'EG-001', routeId: 'ROAD-1', zoneId: 'ZONE-1', position: [69.28, 41.31], bearing: 0, speedKph: 0, fuelPercent: 80, loadPercent: 25, status: 'maintenance', routeProgress: 0, routeDirection: 'outbound', etaSeconds: null, outsideGeofence: false }],
      workers: [{ id: 'SIM-W001', position: [69.28, 41.31], zoneId: 'ZONE-1', facility: 'Demo base', shift: 'on shift' }],
    }
    useOperationsStore.getState().publishTracking(telemetry)
    let state = useOperationsStore.getState()
    expect(fleetViews(state)[0]).toMatchObject({ status: 'maintenance', fuelPercent: 80 })
    expect(workforceViews(state)[0]!.shift).toBe('on shift')
    expect(dailyMetrics(state).activeVehicles).toBe(initial.activeVehicles - 1)
    expect(dailyMetrics(state).activeWorkers).toBe(initial.activeWorkers + 1)
    const view = render(<MemoryRouter><Reports /></MemoryRouter>)
    const snapshotSection = screen.getByText(/Current simulated snapshot/).closest('section')!
    expect(within(snapshotSection).getByText('Active vehicles').parentElement?.textContent).toContain(String(initial.activeVehicles - 1))
    expect(within(snapshotSection).getByText('Workers on shift').parentElement?.textContent).toContain(String(initial.activeWorkers + 1))
    let projected: TrackingSnapshot
    act(() => {
      useOperationsStore.getState().editWorker('SIM-W001', { shift: 'off shift', facilityId: 'FAC-2' })
      state = useOperationsStore.getState()
      projected = projectTracking(telemetry, state)
      state.publishTracking(projected)
    })
    expect(projected!.workers[0]).toMatchObject({ shift: 'off shift', facility: facilitiesSeed[1]!.name })
    expect(dailyMetrics(useOperationsStore.getState()).activeWorkers).toBe(initial.activeWorkers)
    expect(within(snapshotSection).getByText('Workers on shift').parentElement?.textContent).toContain(String(initial.activeWorkers))
    view.unmount()
  })

  it('edits collection data and updates report trends and calculated inventory', () => {
    const record = collectionsSeed.find((item) => item.date === '2026-12-02' && item.status === 'completed' && batchesSeed.some((batch) => batch.collectionId === item.id && batch.stage === 'complete'))!
    const batch = batchesSeed.find((item) => item.collectionId === record.id && item.stage === 'complete')!
    const baseline = dailyMetrics(useOperationsStore.getState()).collectedTonnes
    const stock = productInventory(useOperationsStore.getState(), batch.productId)
    render(<MemoryRouter><Collection /></MemoryRouter>)
    fireEvent.click(screen.getByText(record.id))
    fireEvent.change(screen.getByRole('spinbutton', { name: 'Edit weight tonnes' }), { target: { value: String(record.weightTonnes + 1) } })
    fireEvent.click(screen.getByRole('button', { name: 'Save record' }))
    const state = useOperationsStore.getState()
    expect(dailyMetrics(state).collectedTonnes).toBeCloseTo(baseline + 1)
    expect(trendRows(state, record.date, record.date)[0]!.collected).toBeCloseTo(baseline + 1, 1)
    expect(productInventory(state, batch.productId)).toBeCloseTo(stock + batch.intakeShare * batch.recoveryRate)
  })

  it('edits workforce assignment and exports filtered CSV and printable report', async () => {
    render(<MemoryRouter><Workforce /></MemoryRouter>)
    fireEvent.click(screen.getByText('SIM-W001'))
    fireEvent.change(screen.getByRole('combobox', { name: 'Edit shift' }), { target: { value: 'on shift' } })
    fireEvent.change(screen.getByRole('combobox', { name: 'Edit facility assignment' }), { target: { value: 'FAC-2' } })
    expect(workforceViews(useOperationsStore.getState())[0]).toMatchObject({ shift: 'on shift', facilityId: 'FAC-2' })
    cleanup()

    let csvBlob: Blob | undefined
    Object.defineProperty(URL, 'createObjectURL', { configurable: true, value: vi.fn((blob: Blob) => { csvBlob = blob; return 'blob:demo' }) })
    Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, value: vi.fn() })
    const download = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    const print = vi.spyOn(window, 'print').mockImplementation(() => {})
    render(<MemoryRouter><Reports /></MemoryRouter>)
    expect(within(screen.getByText('Daily register').closest('section')!).getAllByRole('row')).toHaveLength(15)
    fireEvent.change(screen.getByLabelText('Report start date'), { target: { value: '2026-12-02' } })
    expect(screen.getByText(/1 daily periods/)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Export CSV' }))
    expect(download).toHaveBeenCalledOnce()
    expect(csvBlob).toBeDefined()
    const csv = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result))
      reader.onerror = () => reject(reader.error)
      reader.readAsText(csvBlob!)
    })
    expect(csv.split('\n')).toHaveLength(9)
    expect(csv).toContain('COL-001')
    fireEvent.click(screen.getByRole('button', { name: 'Print report' }))
    expect(print).toHaveBeenCalledOnce()
    fireEvent.change(screen.getByLabelText('Report start date'), { target: { value: '2026-12-03' } })
    expect(screen.getByRole('button', { name: 'Export CSV' }).hasAttribute('disabled')).toBe(true)
    expect(screen.getByRole('button', { name: 'Print report' }).hasAttribute('disabled')).toBe(true)
  })

  it('updates facility alerts, batch output and product stock after local edits', () => {
    const batch = batchesSeed.find((item) => item.date === '2026-12-02' && item.stage === 'complete')!
    const facility = facilitiesSeed.find((item) => item.id === batch.facilityId)!
    const stockBefore = productInventory(useOperationsStore.getState(), batch.productId)
    const alertsBefore = dailyMetrics(useOperationsStore.getState()).alerts
    render(<MemoryRouter><Facilities /></MemoryRouter>)
    fireEvent.click(screen.getByText(facility.name))
    fireEvent.change(screen.getByRole('combobox', { name: 'Edit facility status' }), { target: { value: 'maintenance' } })
    fireEvent.change(screen.getByRole('combobox', { name: `Edit ${batch.id} stage` }), { target: { value: 'sorting' } })
    expect(dailyMetrics(useOperationsStore.getState()).alerts).toBe(alertsBefore + (facility.status === 'operational' ? 1 : 0))
    expect(productInventory(useOperationsStore.getState(), batch.productId)).toBeLessThan(stockBefore)
    cleanup()
    render(<MemoryRouter><Products /></MemoryRouter>)
    fireEvent.click(screen.getByText(batch.productId))
    fireEvent.change(screen.getByRole('spinbutton', { name: 'Movement tonnes' }), { target: { value: '2' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add movement' }))
    expect(productInventory(useOperationsStore.getState(), batch.productId)).toBeCloseTo(stockBefore - batch.intakeShare * collectionsSeed.find((item) => item.id === batch.collectionId)!.weightTonnes * batch.recoveryRate + 2)
  })

  it('opens every implemented admin module and the preview navigation', async () => {
    window.history.pushState({}, '', '/admin/fleet')
    render(<App />)
    expect(await screen.findByText('Vehicle directory')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Live 3D Map' }).getAttribute('href')).toBe('/admin/map')
    for (const [link, title] of [
      ['Workforce', 'People & shifts'],
      ['Waste Collection', 'Collection ledger'],
      ['Recycling Facilities', 'Processing network'],
      ['Products', 'Materials & inventory'],
      ['Reports', 'Operational report center'],
      ['Documents', 'Document workspace'],
      ['AI Assistant', 'Analysis workspace'],
    ] as const) {
      fireEvent.click(screen.getByRole('link', { name: link }))
      expect(await screen.findByText(title, { exact: false })).toBeTruthy()
    }
  })
})
