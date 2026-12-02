import { Bot, Boxes, ClipboardList, FileText, LayoutDashboard, Map, Package, Recycle, Settings, Truck, Users, Warehouse, type LucideIcon } from 'lucide-react'

export interface AdminSection {
  path: string
  label: string
  icon: LucideIcon
  group: 'Workspace' | 'Operations' | 'Intelligence' | 'System'
  description: string
}

export const adminSections: AdminSection[] = [
  { path: '/admin', label: 'Overview', icon: LayoutDashboard, group: 'Workspace', description: 'Calculated operational KPIs, material flow and fleet status.' },
  { path: '/admin/map', label: 'Live 3D Map', icon: Map, group: 'Workspace', description: 'Tashkent geography with simulated road-bound fleet and workforce tracking.' },
  { path: '/admin/fleet', label: 'Fleet', icon: Truck, group: 'Operations', description: 'Simulated vehicle telemetry and maintenance records.' },
  { path: '/admin/workforce', label: 'Workforce', icon: Users, group: 'Operations', description: 'Fictional people, shifts and facility assignments.' },
  { path: '/admin/collection', label: 'Waste Collection', icon: ClipboardList, group: 'Operations', description: 'Linked demo collection schedules, volumes and outcomes.' },
  { path: '/admin/facilities', label: 'Recycling Facilities', icon: Warehouse, group: 'Operations', description: 'Processing capacity, stages and recovered output.' },
  { path: '/admin/products', label: 'Products', icon: Package, group: 'Operations', description: 'Material batches, movements and calculated inventory.' },
  { path: '/admin/documents', label: 'Documents', icon: FileText, group: 'Intelligence', description: 'Local PDF/TXT extraction, preview, search and transparent analysis.' },
  { path: '/admin/assistant', label: 'AI Assistant', icon: Bot, group: 'Intelligence', description: 'Rule-based operational copilot over simulated session data; no model connected.' },
  { path: '/admin/reports', label: 'Reports', icon: Boxes, group: 'Intelligence', description: 'Date-filtered performance, CSV export and print views.' },
  { path: '/admin/settings', label: 'Settings', icon: Settings, group: 'System', description: 'Future workspace configuration.' },
]

export const groupOrder: AdminSection['group'][] = ['Workspace', 'Operations', 'Intelligence', 'System']
export { Recycle }
