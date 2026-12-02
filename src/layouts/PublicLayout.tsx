import { useState } from 'react'
import { Link, Outlet } from 'react-router-dom'
import { Menu, X } from 'lucide-react'

export function PublicLayout() {
  const [open, setOpen] = useState(false)
  return <div className="public-site">
    <header className="public-header">
      <Link to="/" className="public-wordmark" aria-label="ECOGRID home"><span className="public-wordmark-mark">E<span>.</span></span><span>ECOGRID</span></Link>
      <nav className={open ? 'public-nav is-open' : 'public-nav'} aria-label="Public navigation">
        <a href="#vision" onClick={() => setOpen(false)}>Vision</a>
        <a href="#process" onClick={() => setOpen(false)}>The process</a>
        <a href="#platform" onClick={() => setOpen(false)}>The platform</a>
        <Link to="/admin" onClick={() => setOpen(false)} className="public-nav-demo">Open demo <span aria-hidden="true">↗</span></Link>
      </nav>
      <button type="button" className="public-menu-button" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X size={24} /> : <Menu size={24} />}</button>
    </header>
    <Outlet />
    <footer className="public-footer"><Link to="/" className="public-footer-brand">ECOGRID<span>.</span></Link><div><a href="#vision">Vision</a><a href="#process">Process</a><a href="#platform">Platform</a><Link to="/admin">Admin demonstration</Link></div><p>Concept demonstration · All operational data is simulated.<br />No live company telemetry or production AI.</p><span>© 2026 ECOGRID</span></footer>
  </div>
}
