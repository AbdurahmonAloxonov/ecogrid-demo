import { Plus } from 'lucide-react'
import { useState } from 'react'
import { DEMO_DATE, type ProductRecord } from '../../lib/data/operations'
import { batchOutput, productInventory } from '../../lib/data/operationsSelectors'
import { useOperationsStore } from '../../lib/store/operations'
import { actionClass, DataTable, DetailDrawer, DetailRow, inputClass, MetricRail, ModuleBar, SearchField, StatusPill, type Column } from './Primitives'

export default function Products() {
  const state = useOperationsStore()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [movementKind, setMovementKind] = useState<'receipt' | 'dispatch'>('receipt')
  const [quantity, setQuantity] = useState('')
  const selected = state.products.find((product) => product.id === selectedId)
  const filtered = state.products.filter((product) => (category === 'all' || product.category === category) && `${product.id} ${product.name}`.toLowerCase().includes(query.toLowerCase()))
  const columns: Column<ProductRecord>[] = [
    { key: 'name', title: 'Product / material', sort: (row) => row.name, render: (row) => <span className="font-semibold text-white">{row.name}<span className="ml-2 font-normal text-[#79917e]">{row.id}</span></span> },
    { key: 'category', title: 'Classification', sort: (row) => row.category, render: (row) => row.category },
    { key: 'opening', title: 'Opening', sort: (row) => row.openingTonnes, render: (row) => `${row.openingTonnes.toFixed(1)} t` },
    { key: 'production', title: 'Batch output', sort: (row) => state.batches.filter((batch) => batch.productId === row.id).reduce((sum, batch) => sum + batchOutput(state, batch), 0), render: (row) => `${state.batches.filter((batch) => batch.productId === row.id).reduce((sum, batch) => sum + batchOutput(state, batch), 0).toFixed(1)} t` },
    { key: 'stock', title: 'Demo stock', sort: (row) => productInventory(state, row.id), render: (row) => <span className="font-semibold tabular-nums text-emerald-300">{productInventory(state, row.id).toFixed(1)} t</span> },
  ]
  const totalStock = state.products.reduce((sum, product) => sum + productInventory(state, product.id), 0)
  return <div className="space-y-5"><ModuleBar eyebrow="Product management" title="Materials & inventory" note="Stock = opening + linked batch output + receipts − dispatches · local demo movements" />
    <MetricRail items={[{ label: 'Catalog entries', value: String(state.products.length) }, { label: 'Raw streams', value: String(state.products.filter((item) => item.category === 'Raw material').length) }, { label: 'Finished products', value: String(state.products.filter((item) => item.category === 'Finished product').length) }, { label: 'Calculated stock', value: totalStock.toFixed(1), unit: 't' }]} />
    <div className="flex flex-wrap gap-3"><SearchField value={query} onChange={setQuery} placeholder="Search material or product" /><select aria-label="Filter product category" value={category} onChange={(event) => setCategory(event.target.value)} className={inputClass}><option value="all">All classifications</option><option value="Raw material">Raw material</option><option value="Recycled material">Recycled material</option><option value="Finished product">Finished product</option></select></div>
    <DataTable rows={filtered} columns={columns} rowKey={(row) => row.id} onRow={(row) => setSelectedId(row.id)} pageSize={5} />
    {selected && <DetailDrawer title={selected.name} subtitle={`Product ledger · ${selected.id}`} onClose={() => setSelectedId(null)}><StatusPill value={selected.category} /><div className="mt-5"><DetailRow label="Opening stock" value={`${selected.openingTonnes.toFixed(1)} t`} /><DetailRow label="Production batches" value={state.batches.filter((batch) => batch.productId === selected.id).length} /><DetailRow label="Calculated inventory" value={`${productInventory(state, selected.id).toFixed(1)} t`} /></div><h3 className="mt-7 text-sm font-semibold">Recent batch output</h3><div className="mt-2 max-h-40 space-y-2 overflow-y-auto">{state.batches.filter((batch) => batch.productId === selected.id).slice(0, 8).map((batch) => <div key={batch.id} className="flex justify-between border-b border-white/10 py-2 text-xs"><span>{batch.id} · {batch.date}</span><span className="text-emerald-300">+{batchOutput(state, batch).toFixed(1)} t</span></div>)}</div><h3 className="mt-7 text-sm font-semibold">Movement history</h3><div className="mt-2 space-y-2">{state.movements.filter((movement) => movement.productId === selected.id).map((movement) => <div key={movement.id} className="flex justify-between gap-3 border-b border-white/10 py-2 text-xs"><span>{movement.date} · {movement.reference}</span><span className={movement.kind === 'receipt' ? 'text-emerald-300' : 'text-amber-200'}>{movement.kind === 'receipt' ? '+' : '−'}{movement.quantityTonnes.toFixed(1)} t</span></div>)}</div><form className="mt-7 space-y-3 border-t border-white/10 pt-5" onSubmit={(event) => { event.preventDefault(); const amount = Number(quantity); if (!Number.isFinite(amount) || amount <= 0 || (movementKind === 'dispatch' && amount > productInventory(state, selected.id))) return; state.addMovement({ date: DEMO_DATE, productId: selected.id, kind: movementKind, quantityTonnes: amount, reference: 'Local demo adjustment' }); setQuantity('') }}><h3 className="text-sm font-semibold">Record local movement</h3><div className="flex gap-2"><select aria-label="Movement type" value={movementKind} onChange={(event) => setMovementKind(event.target.value as 'receipt' | 'dispatch')} className={`${inputClass} flex-1`}><option value="receipt">Receipt</option><option value="dispatch">Dispatch</option></select><input aria-label="Movement tonnes" type="number" min="0.1" step="0.1" required value={quantity} onChange={(event) => setQuantity(event.target.value)} placeholder="Tonnes" className={`${inputClass} w-28`} /></div><button type="submit" className={actionClass}><Plus size={14} /> Add movement</button></form></DetailDrawer>}
  </div>
}
