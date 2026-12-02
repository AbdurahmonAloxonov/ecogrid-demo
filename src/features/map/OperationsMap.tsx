import { useEffect, useRef, useState } from 'react'
import { Map as MapLibre, NavigationControl, setWorkerUrl, type GeoJSONSource } from 'maplibre-gl'
import type { Feature, Polygon } from 'geojson'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import 'maplibre-gl/dist/maplibre-gl.css'
import { MapPin, Rotate3D } from 'lucide-react'
import { mockOverview } from '../../lib/data/mock'
import type { DistrictSite } from '../../lib/data/models'
import { SimulationBadge } from '../../components/SimulationBadge'

setWorkerUrl(workerUrl)

function sitePolygon(site: DistrictSite): Feature<Polygon> {
  const [longitude, latitude] = site.coordinates
  const radius = .008
  return {
    type: 'Feature',
    properties: { name: site.name, throughput: site.throughput, type: site.type },
    geometry: { type: 'Polygon', coordinates: [[
      [longitude - radius, latitude - radius], [longitude + radius, latitude - radius],
      [longitude + radius, latitude + radius], [longitude - radius, latitude + radius],
      [longitude - radius, latitude - radius],
    ]] },
  }
}

export default function OperationsMap() {
  const container = useRef<HTMLDivElement>(null)
  const [error, setError] = useState<string | null>(null)
  const [selected, setSelected] = useState<DistrictSite | null>(null)
  const sites = mockOverview.data.sites

  useEffect(() => {
    if (!container.current) return
    const canvas = document.createElement('canvas')
    if (!canvas.getContext('webgl2')) return

    const map = new MapLibre({
      container: container.current,
      style: 'https://demotiles.maplibre.org/style.json',
      center: [69.25, 41.32],
      zoom: 10.7,
      pitch: 58,
      bearing: -20,
    })
    map.addControl(new NavigationControl({ visualizePitch: true }), 'top-right')
    map.on('error', () => setError('Map tiles could not load. Check your internet connection.'))
    map.on('load', () => {
      map.addSource('simulated-sites', { type: 'geojson', data: { type: 'FeatureCollection', features: sites.map(sitePolygon) } })
      map.addLayer({ id: 'site-columns', type: 'fill-extrusion', source: 'simulated-sites', paint: {
        'fill-extrusion-color': ['case', ['==', ['get', 'type'], 'Recovery facility'], '#39d881', '#a6e5b0'],
        'fill-extrusion-height': ['*', ['get', 'throughput'], 8],
        'fill-extrusion-base': 0,
        'fill-extrusion-opacity': .8,
      } })
      map.on('click', 'site-columns', (event) => {
        const feature = event.features?.[0]
        const site = sites.find((item) => item.name === feature?.properties?.name)
        if (site) setSelected(site)
      })
      map.on('mouseenter', 'site-columns', () => { map.getCanvas().style.cursor = 'pointer' })
      map.on('mouseleave', 'site-columns', () => { map.getCanvas().style.cursor = '' })
      const source = map.getSource('simulated-sites') as GeoJSONSource | undefined
      if (!source) setError('Simulated map layer could not load.')
    })
    return () => map.remove()
  }, [sites])

  const webgl2Available = typeof document !== 'undefined' && !!document.createElement('canvas').getContext('webgl2')

  return <div className="grid gap-5 xl:grid-cols-[1fr_280px]">
    <section className="min-w-0 overflow-hidden rounded-lg border border-white/10 bg-[#19221b]"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4"><div><h2 className="text-sm font-semibold">Tashkent network / spatial preview</h2><p className="mt-1 text-xs text-[#8fa391]">Illustrative locations and extrusion heights · not live tracking</p></div><SimulationBadge compact /></div>{webgl2Available ? <div className="relative"><div ref={container} className="h-[540px] w-full bg-[#26352a]" aria-label="Interactive map showing simulated facility locations in Tashkent" />{error && <div role="alert" className="absolute bottom-4 left-4 max-w-sm rounded bg-[#18221b] p-3 text-xs text-amber-200 shadow-lg">{error}</div>}</div> : <div role="alert" className="grid h-[540px] place-items-center px-8 text-center text-sm text-[#b5c9b8]">WebGL 2 is unavailable. The spatial preview cannot render on this device.</div>}</section>
    <aside className="space-y-5"><div className="rounded-lg border border-white/10 bg-[#19221b] p-5"><div className="flex items-center gap-2 text-emerald-400"><Rotate3D size={17} /><span className="text-[10px] font-bold uppercase tracking-[.17em]">Map layers</span></div><h3 className="mt-5 text-lg font-semibold">Operational footprint</h3><p className="mt-2 text-xs leading-6 text-[#94a797]">Extruded blocks visualize sample site throughput. Heights are illustrative, not architectural models or sensor readings.</p><div className="mt-6 flex items-center gap-3 border-t border-white/10 pt-5 text-xs"><span className="size-3 rounded bg-[#39d881]" /> Recovery facility</div><div className="mt-3 flex items-center gap-3 text-xs"><span className="size-3 rounded bg-[#a6e5b0]" /> Collection hub</div></div><div className="rounded-lg border border-white/10 bg-[#19221b] p-5"><div className="flex items-center gap-2 text-emerald-400"><MapPin size={17} /><span className="text-[10px] font-bold uppercase tracking-[.17em]">Sample sites</span></div><div className="mt-4 space-y-2">{sites.map((site) => <button key={site.id} onClick={() => setSelected(site)} className={`w-full rounded border px-3 py-3 text-left text-xs transition-colors ${selected?.id === site.id ? 'border-emerald-400/50 bg-emerald-400/10' : 'border-white/8 hover:border-white/25'}`}><span className="block font-semibold text-white">{site.name}</span><span className="mt-1 block text-[#849988]">{site.type}</span></button>)}</div>{selected && <p className="mt-4 border-t border-white/10 pt-4 text-xs text-emerald-300">{selected.name}: {selected.throughput} simulated tonnes/day</p>}</div></aside>
  </div>
}
