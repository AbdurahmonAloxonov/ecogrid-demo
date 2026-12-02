import { useEffect, useRef, useState } from 'react'
import { Download, FileSearch, FileText, Search, Trash2, UploadCloud } from 'lucide-react'
import { analysisReport, extractDocument, validateDocument, type DocumentAnalysis, type DocumentKind } from '../../lib/documents/analysis'
import { actionClass, inputClass, panelClass } from '../operations/Primitives'

interface LocalDocument { id: number; name: string; size: number; kind: DocumentKind; addedAt: string; previewUrl: string; analysis: DocumentAnalysis }
let nextDocumentId = 1

export default function Documents() {
  const [documents, setDocuments] = useState<LocalDocument[]>([])
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [query, setQuery] = useState('')
  const [dragging, setDragging] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [tab, setTab] = useState<'preview' | 'text'>('preview')
  const picker = useRef<HTMLInputElement>(null)
  const urls = useRef(new Set<string>())
  useEffect(() => () => { for (const url of urls.current) URL.revokeObjectURL(url) }, [])
  const selected = documents.find((document) => document.id === selectedId) ?? null
  const filtered = documents.filter((document) => `${document.name} ${document.analysis.text} ${document.analysis.keywords.map((word) => word.word).join(' ')}`.toLowerCase().includes(query.toLowerCase()))
  const addFiles = async (files: FileList | File[]) => {
    if (!files.length) return
    setError(''); setBusy(true)
    const added: LocalDocument[] = []
    const failures: string[] = []
    for (const file of Array.from(files)) {
      const validation = validateDocument(file)
      if ('error' in validation) { failures.push(`${file.name}: ${validation.error}`); continue }
      try {
        const analysis = await extractDocument(file)
        const previewUrl = URL.createObjectURL(file)
        urls.current.add(previewUrl)
        added.push({ id: nextDocumentId++, name: file.name, size: file.size, kind: validation.kind, addedAt: new Date().toLocaleString(), previewUrl, analysis })
      } catch (cause) { failures.push(`${file.name}: ${cause instanceof Error ? cause.message : String(cause)}`) }
    }
    if (added.length) { setDocuments((current) => [...added, ...current]); setSelectedId(added[0]!.id); setTab('preview') }
    if (failures.length) setError(failures.join(' '))
    setBusy(false)
    if (picker.current) picker.current.value = ''
  }
  const remove = (document: LocalDocument) => {
    URL.revokeObjectURL(document.previewUrl)
    urls.current.delete(document.previewUrl)
    setDocuments((current) => current.filter((item) => item.id !== document.id))
    if (selectedId === document.id) setSelectedId(null)
  }
  const download = (document: LocalDocument) => {
    const report = analysisReport(document.name, document.analysis, document.size)
    const url = URL.createObjectURL(new Blob([report], { type: 'text/plain;charset=utf-8' }))
    const link = window.document.createElement('a')
    link.href = url; link.download = `${document.name.replace(/\.[^.]+$/, '')}-analysis.txt`; link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  return <div className="space-y-5"><div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-emerald-400">Document intelligence / local demo</p><h2 className="mt-1 text-xl font-semibold">Document workspace</h2><p className="mt-1 text-xs text-[#91a994]">PDF and UTF-8 TXT analysis stays in this browser session. No document is uploaded to a server.</p></div><span className="rounded border border-emerald-300/20 px-3 py-1.5 text-[11px] text-emerald-300">{documents.length} local documents</span></div>
    <div className="grid gap-5 xl:grid-cols-[320px_minmax(0,1fr)]"><aside className={`${panelClass} h-fit overflow-hidden`}><div className="p-4"><input ref={picker} type="file" accept=".pdf,.txt,application/pdf,text/plain" multiple className="sr-only" aria-label="Choose PDF or TXT documents" onChange={(event) => { if (event.target.files) void addFiles(event.target.files) }} /><div onDragOver={(event) => { event.preventDefault(); setDragging(true) }} onDragLeave={() => setDragging(false)} onDrop={(event) => { event.preventDefault(); setDragging(false); void addFiles(event.dataTransfer.files) }} className={`rounded-lg border border-dashed p-5 text-center transition-colors ${dragging ? 'border-emerald-300 bg-emerald-400/10' : 'border-white/20 bg-[#131e17]'}`}><UploadCloud size={24} className="mx-auto text-emerald-300" /><p className="mt-2 text-sm font-semibold">Drop documents here</p><p className="mt-1 text-[11px] text-[#88a18d]">PDF or TXT · 5 MB per file</p><button type="button" disabled={busy} onClick={() => picker.current?.click()} className={`${actionClass} mt-4 disabled:opacity-50`}>Browse files</button></div>{busy && <p role="status" className="mt-3 text-xs text-emerald-300">Extracting document text locally…</p>}{error && <p role="alert" className="mt-3 rounded border border-rose-300/20 bg-rose-300/10 p-3 text-xs text-rose-200">{error}</p>}</div><div className="border-t border-white/10 p-4"><label className="flex items-center gap-2 text-[#8ca590]"><Search size={15} /><input aria-label="Search documents" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name, text or keywords" className={`${inputClass} min-w-0 flex-1`} /></label></div><div className="max-h-[480px] overflow-y-auto border-t border-white/10">{filtered.map((document) => <button key={document.id} type="button" onClick={() => { setSelectedId(document.id); setTab('preview') }} className={`flex w-full items-start gap-3 border-b border-white/[.06] px-4 py-3 text-left hover:bg-white/[.04] ${selectedId === document.id ? 'bg-emerald-400/[.08]' : ''}`}><FileText size={17} className="mt-0.5 shrink-0 text-emerald-300" /><span className="min-w-0"><strong className="block truncate text-xs text-[#e4eee5]">{document.name}</strong><span className="mt-1 block text-[10px] text-[#8da591]">{document.kind} · {(document.size / 1024).toFixed(1)} KB · {document.analysis.scanned ? 'No extractable text' : `${document.analysis.text.length} characters`}</span></span></button>)}{!filtered.length && <p className="p-5 text-center text-xs text-[#91a994]">{documents.length ? 'No documents match this search.' : 'No local documents yet.'}</p>}</div></aside>
      <section className={`${panelClass} min-w-0 overflow-hidden`} aria-label="Document analysis">{selected ? <><div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 px-5 py-4"><div><p className="text-[10px] uppercase tracking-[.16em] text-emerald-400">{selected.kind} · local analysis</p><h3 className="mt-1 break-all text-lg font-semibold">{selected.name}</h3><p className="mt-1 text-[11px] text-[#8ca791]">Added {selected.addedAt} · {(selected.size / 1024).toFixed(1)} KB · {selected.analysis.pages === null ? 'Plain text' : `${selected.analysis.pages} pages`}</p></div><div className="flex gap-2"><button type="button" onClick={() => download(selected)} className={actionClass}><Download size={14} /> Analysis report</button><button type="button" onClick={() => remove(selected)} aria-label={`Delete ${selected.name}`} className="rounded border border-rose-300/20 p-2 text-rose-200 hover:bg-rose-300/10"><Trash2 size={16} /></button></div></div>{selected.analysis.scanned ? <div className="m-5 rounded border border-amber-300/20 bg-amber-300/[.06] p-4 text-xs leading-5 text-amber-100">No extractable text was found. This may be a scanned or image-only PDF. OCR is not available in this demonstration.</div> : <div className="grid gap-4 p-5 lg:grid-cols-[1.4fr_1fr]"><div><p className="text-[10px] font-bold uppercase tracking-[.15em] text-[#8ca992]">Extractive summary</p><ol className="mt-3 space-y-3 text-xs leading-6 text-[#d0dfd2]">{selected.analysis.summary.map((sentence, index) => <li key={index} className="border-l-2 border-emerald-400/45 pl-3">{sentence}</li>)}</ol><p className="mt-3 text-[10px] text-[#819b87]">Selected sentences from the actual extracted text; no generative model is used.</p></div><div><p className="text-[10px] font-bold uppercase tracking-[.15em] text-[#8ca992]">Frequent keywords</p><div className="mt-3 flex flex-wrap gap-2">{selected.analysis.keywords.map((item) => <span key={item.word} className="rounded border border-white/10 bg-white/[.04] px-2 py-1 text-[11px] text-[#c2d4c5]">{item.word} <span className="text-emerald-300">{item.count}</span></span>)}</div></div></div>}<div className="border-t border-white/10"><div className="flex gap-1 border-b border-white/10 px-5 pt-3"><button type="button" onClick={() => setTab('preview')} className={`px-3 py-2 text-xs ${tab === 'preview' ? 'border-b-2 border-emerald-400 text-emerald-300' : 'text-[#94aa98]'}`}>Preview</button><button type="button" onClick={() => setTab('text')} className={`px-3 py-2 text-xs ${tab === 'text' ? 'border-b-2 border-emerald-400 text-emerald-300' : 'text-[#94aa98]'}`}>Extracted text</button></div>{tab === 'preview' ? selected.kind === 'PDF' ? <iframe title={`Preview ${selected.name}`} src={selected.previewUrl} className="h-[500px] w-full border-0 bg-white" /> : <pre className="max-h-[500px] min-h-[260px] overflow-auto whitespace-pre-wrap break-words p-5 text-xs leading-6 text-[#d5e2d6]">{selected.analysis.text}</pre> : <pre className="max-h-[500px] min-h-[260px] overflow-auto whitespace-pre-wrap break-words p-5 text-xs leading-6 text-[#d5e2d6]">{selected.analysis.text || 'No extractable text. OCR is not available.'}</pre>}</div></> : <div className="grid min-h-[600px] place-items-center p-8 text-center"><div><FileSearch size={34} className="mx-auto text-emerald-300" /><h3 className="mt-4 text-lg font-semibold">Select a local document</h3><p className="mt-2 max-w-sm text-xs leading-5 text-[#90a995]">Upload a PDF or TXT file to inspect its actual contents, metadata, summary and keywords.</p></div></div>}</section></div>
  </div>
}
