import type { DataEnvelope, OverviewSnapshot } from './models'

export const mockOverview: DataEnvelope<OverviewSnapshot> = {
  origin: 'simulation',
  asOf: '2026-12-02T09:00:00+05:00',
  data: {
    metrics: [
      { id: 'collected', label: 'Waste collected', value: '1,284', unit: 'tonnes / month', change: '+8.2%', direction: 'up' },
      { id: 'recovered', label: 'Material recovered', value: '487', unit: 'tonnes / month', change: '+12.4%', direction: 'up' },
      { id: 'coverage', label: 'Service coverage', value: '94.6', unit: '% of planned routes', change: '+2.1%', direction: 'up' },
      { id: 'diversion', label: 'Landfill diversion', value: '37.9', unit: '% of collected', change: '+3.8%', direction: 'up' },
    ],
    trend: [
      { period: 'Jun', collected: 1040, recovered: 312 },
      { period: 'Jul', collected: 1086, recovered: 338 },
      { period: 'Aug', collected: 1124, recovered: 356 },
      { period: 'Sep', collected: 1172, recovered: 398 },
      { period: 'Oct', collected: 1209, recovered: 421 },
      { period: 'Nov', collected: 1240, recovered: 453 },
      { period: 'Dec', collected: 1284, recovered: 487 },
    ],
    fleet: [
      { id: 'EG-042', name: 'Compactor 042', district: 'Yunusabad', status: 'On route', loadPercent: 68 },
      { id: 'EG-018', name: 'Electric 018', district: 'Mirabad', status: 'On route', loadPercent: 41 },
      { id: 'EG-031', name: 'Compactor 031', district: 'Chilanzar', status: 'At facility', loadPercent: 92 },
      { id: 'EG-007', name: 'Electric 007', district: 'Shaykhontohur', status: 'Maintenance', loadPercent: 12 },
    ],
    events: [
      { id: 'evt-1', category: 'Recovery', title: 'Sorting line throughput updated', description: 'Mirabad recovery facility · 42 t processed', time: '08:42', tone: 'emerald' },
      { id: 'evt-2', category: 'Fleet', title: 'Vehicle returned to facility', description: 'EG-031 · Chilanzar collection circuit', time: '08:18', tone: 'neutral' },
      { id: 'evt-3', category: 'Attention', title: 'Route requires review', description: 'Yunusabad sector 04 · capacity threshold', time: '07:56', tone: 'amber' },
    ],
    sites: [
      { id: 'site-1', name: 'Yunusabad hub', coordinates: [69.286, 41.37], throughput: 38, type: 'Collection hub' },
      { id: 'site-2', name: 'Mirabad recovery', coordinates: [69.294, 41.289], throughput: 72, type: 'Recovery facility' },
      { id: 'site-3', name: 'Chilanzar hub', coordinates: [69.203, 41.275], throughput: 44, type: 'Collection hub' },
      { id: 'site-4', name: 'Shaykhontohur hub', coordinates: [69.24, 41.327], throughput: 31, type: 'Collection hub' },
    ],
  },
}
