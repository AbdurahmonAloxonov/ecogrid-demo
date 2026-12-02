import { Bot, Boxes, ClipboardList, FileText, LayoutDashboard, Map, Package, Recycle, Settings, Truck, Users, Warehouse, type LucideIcon } from 'lucide-react'

export interface AdminSection {
  path: string
  label: string
  icon: LucideIcon
  group: 'Workspace' | 'Operations' | 'Intelligence' | 'System'
  description: string
}

export const adminSections: AdminSection[] = [
  { path: '/admin', label: 'Overview', icon: LayoutDashboard, group: 'Workspace', description: 'A consolidated picture of network performance.' },
  { path: '/admin/map', label: 'Live 3D Map', icon: Map, group: 'Workspace', description: 'Tashkent geography with simulated road-bound fleet and workforce tracking.' },
  { path: '/admin/fleet', label: 'Fleet', icon: Truck, group: 'Operations', description: 'Vehicles, utilization and service readiness.' },
  { path: '/admin/workforce', label: 'Workforce', icon: Users, group: 'Operations', description: 'Teams, shifts and field coordination.' },
  { path: '/admin/collection', label: 'Waste Collection', icon: ClipboardList, group: 'Operations', description: 'Routes, collection volumes and service coverage.' },
  { path: '/admin/facilities', label: 'Recycling Facilities', icon: Warehouse, group: 'Operations', description: 'Facility throughput and processing capacity.' },
  { path: '/admin/products', label: 'Products', icon: Package, group: 'Operations', description: 'Recovered material and circular products.' },
  { path: '/admin/documents', label: 'Documents', icon: FileText, group: 'Intelligence', description: 'Contracts, permits and operational records.' },
  { path: '/admin/assistant', label: 'AI Assistant', icon: Bot, group: 'Intelligence', description: 'Future decision-support interface; no model is connected.' },
  { path: '/admin/reports', label: 'Reports', icon: Boxes, group: 'Intelligence', description: 'Performance reporting and export workflows.' },
  { path: '/admin/settings', label: 'Settings', icon: Settings, group: 'System', description: 'Future workspace configuration.' },
]

export const groupOrder: AdminSection['group'][] = ['Workspace', 'Operations', 'Intelligence', 'System']
export { Recycle }
