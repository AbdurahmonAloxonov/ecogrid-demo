export const MAX_DOCUMENT_BYTES = 5 * 1024 * 1024
export type DocumentKind = 'PDF' | 'TXT'

export interface DocumentAnalysis {
  text: string
  pages: number | null
  title: string
  keywords: { word: string; count: number }[]
  summary: string[]
  scanned: boolean
}

export function validateDocument(file: Pick<File, 'name' | 'size' | 'type'>): { kind: DocumentKind } | { error: string } {
  const extension = file.name.split('.').at(-1)?.toLowerCase()
  if (extension !== 'pdf' && extension !== 'txt') return { error: 'Only PDF and TXT documents are supported.' }
  if (file.size === 0) return { error: 'The selected file is empty.' }
  if (file.size > MAX_DOCUMENT_BYTES) return { error: 'The file exceeds the 5 MB local processing limit.' }
  if (extension === 'pdf' && file.type && file.type !== 'application/pdf') return { error: 'The PDF file type does not match its extension.' }
  if (extension === 'txt' && file.type && !['text/plain', 'text/x-log'].includes(file.type)) return { error: 'The TXT file type does not match its extension.' }
  return { kind: extension === 'pdf' ? 'PDF' : 'TXT' }
}

const stopWords = new Set('about after again also among and are because been before between could each from have into more only other over such than that their there these this those through under very were what when where which while with would your document report page data'.split(' '))

export function analyzeText(text: string): Pick<DocumentAnalysis, 'keywords' | 'summary'> {
  const words = text.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) ?? []
  const frequencies = new Map<string, number>()
  for (const word of words) if (!stopWords.has(word)) frequencies.set(word, (frequencies.get(word) ?? 0) + 1)
  const keywords = [...frequencies].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 8).map(([word, count]) => ({ word, count }))
  const sentences = text.replace(/\s+/g, ' ').trim().match(/[^.!?]+[.!?]?/g)?.map((item) => item.trim()).filter((item) => item.length > 15) ?? []
  const ranked = sentences.map((sentence, index) => ({ sentence, index, score: (sentence.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) ?? []).reduce((sum, word) => sum + (frequencies.get(word) ?? 0), 0) / Math.max(1, sentence.length) }))
  const summary = ranked.sort((a, b) => b.score - a.score || a.index - b.index).slice(0, 3).sort((a, b) => a.index - b.index).map((item) => item.sentence)
  return { keywords, summary }
}

export async function extractDocument(file: File): Promise<DocumentAnalysis> {
  const validation = validateDocument(file)
  if ('error' in validation) throw new Error(validation.error)
  if (validation.kind === 'TXT') {
    let text: string
    try { text = new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer()) }
    catch { throw new Error('TXT must contain valid UTF-8 text.') }
    if (!text.trim()) throw new Error('The TXT file contains no readable text.')
    return { text, pages: null, title: file.name, scanned: false, ...analyzeText(text) }
  }
  const header = new TextDecoder().decode(await file.slice(0, 5).arrayBuffer())
  if (header !== '%PDF-') throw new Error('This file does not have a valid PDF header.')
  // PDF.js and its worker load only when a PDF is selected. Text extraction runs in the worker.
  const [{ getDocument, GlobalWorkerOptions }, worker] = await Promise.all([
    import('pdfjs-dist'), import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
  ])
  GlobalWorkerOptions.workerSrc = worker.default
  const task = getDocument({ data: new Uint8Array(await file.arrayBuffer()), useSystemFonts: true })
  try {
    const pdf = await task.promise
    const parts: string[] = []
    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
      const page = await pdf.getPage(pageNumber)
      const content = await page.getTextContent()
      parts.push(content.items.map((item) => 'str' in item ? item.str : '').join(' ').trim())
      // Yield between pages so document controls stay responsive on modest hardware.
      await new Promise<void>((resolve) => setTimeout(resolve, 0))
    }
    const text = parts.filter(Boolean).join('\n\n')
    return { text, pages: pdf.numPages, title: file.name, scanned: !text.trim(), ...analyzeText(text) }
  } finally { await task.destroy() }
}

export function analysisReport(name: string, analysis: DocumentAnalysis, size: number): string {
  return [`ECOGRID local document analysis`, `File: ${name}`, `Size: ${size} bytes`, `Type: ${analysis.pages === null ? 'TXT' : 'PDF'}`, `Pages: ${analysis.pages ?? 'not applicable'}`, `Extracted characters: ${analysis.text.length}`, `OCR: not available`, '', 'Extractive summary:', ...(analysis.summary.length ? analysis.summary : ['No readable text to summarize.']), '', 'Keywords (frequency in extracted text):', ...(analysis.keywords.length ? analysis.keywords.map((item) => `${item.word}: ${item.count}`) : ['None'])].join('\n')
}
