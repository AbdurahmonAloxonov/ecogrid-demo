import { Suspense, lazy } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { adminSections } from './navigation'
import { AdminLayout } from '../layouts/AdminLayout'
import { PublicLayout } from '../layouts/PublicLayout'
import { SectionPreview } from '../features/sections/SectionPreview'

const PublicHome = lazy(() => import('../features/sections/PublicHome'))
const Overview = lazy(() => import('../features/overview/Overview'))
const OperationsMap = lazy(() => import('../features/map/OperationsMap'))

export function App() {
  return <BrowserRouter><Suspense fallback={<div role="status" className="grid min-h-screen place-items-center bg-[#101512] text-sm text-emerald-300">Loading ECOGRID…</div>}><Routes>
    <Route element={<PublicLayout />}><Route index element={<PublicHome />} /></Route>
    <Route path="admin" element={<AdminLayout />}><Route index element={<Overview />} /><Route path="map" element={<OperationsMap />} />{adminSections.filter((section) => !['/admin', '/admin/map'].includes(section.path)).map((section) => <Route key={section.path} path={section.path.slice('/admin/'.length)} element={<SectionPreview path={section.path} />} />)}</Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes></Suspense></BrowserRouter>
}
