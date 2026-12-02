import { Suspense, lazy } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { adminSections } from './navigation'
import { AdminLayout } from '../layouts/AdminLayout'
import { PublicLayout } from '../layouts/PublicLayout'
import { SectionPreview } from '../features/sections/SectionPreview'

const PublicHome = lazy(() => import('../features/sections/PublicHome'))
const Overview = lazy(() => import('../features/operations/ExecutiveOverview'))
const OperationsMap = lazy(() => import('../features/map/OperationsMap'))
const Fleet = lazy(() => import('../features/operations/Fleet'))
const Workforce = lazy(() => import('../features/operations/Workforce'))
const Collection = lazy(() => import('../features/operations/Collection'))
const Facilities = lazy(() => import('../features/operations/Facilities'))
const Products = lazy(() => import('../features/operations/Products'))
const Reports = lazy(() => import('../features/operations/Reports'))
const Documents = lazy(() => import('../features/documents/Documents'))
const AiAssistant = lazy(() => import('../features/ai/AiAssistant'))

export function App() {
  return <BrowserRouter><Suspense fallback={<div role="status" className="grid min-h-screen place-items-center bg-[#101512] text-sm text-emerald-300">Loading ECOGRID…</div>}><Routes>
    <Route element={<PublicLayout />}><Route index element={<PublicHome />} /></Route>
    <Route path="admin" element={<AdminLayout />}><Route index element={<Overview />} /><Route path="map" element={<OperationsMap />} /><Route path="fleet" element={<Fleet />} /><Route path="workforce" element={<Workforce />} /><Route path="collection" element={<Collection />} /><Route path="facilities" element={<Facilities />} /><Route path="products" element={<Products />} /><Route path="reports" element={<Reports />} /><Route path="documents" element={<Documents />} /><Route path="assistant" element={<AiAssistant />} />{adminSections.filter((section) => !['/admin', '/admin/map', '/admin/fleet', '/admin/workforce', '/admin/collection', '/admin/facilities', '/admin/products', '/admin/reports', '/admin/documents', '/admin/assistant'].includes(section.path)).map((section) => <Route key={section.path} path={section.path.slice('/admin/'.length)} element={<SectionPreview path={section.path} />} />)}</Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes></Suspense></BrowserRouter>
}
