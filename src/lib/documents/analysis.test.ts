/// <reference types="node" />
// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest'
import { PDFDocument, StandardFonts } from 'pdf-lib'
import { analysisReport, analyzeText, extractDocument, validateDocument, MAX_DOCUMENT_BYTES } from './analysis'

vi.mock('pdfjs-dist/build/pdf.worker.min.mjs?url', async () => {
  const { resolve } = await import('node:path')
  const { pathToFileURL } = await import('node:url')
  return { default: pathToFileURL(resolve(process.cwd(), 'node_modules/pdfjs-dist/build/pdf.worker.min.mjs')).href }
})

describe('local document intelligence', () => {
  it('validates type, size, empty files and actual text', async () => {
    expect(validateDocument({ name: 'image.png', size: 10, type: 'image/png' })).toHaveProperty('error')
    expect(validateDocument({ name: 'empty.txt', size: 0, type: 'text/plain' })).toHaveProperty('error')
    expect(validateDocument({ name: 'large.pdf', size: MAX_DOCUMENT_BYTES + 1, type: 'application/pdf' })).toHaveProperty('error')
    expect(validateDocument({ name: 'false.pdf', size: 5, type: 'text/plain' })).toHaveProperty('error')
    const file = new File(['Fleet maintenance is scheduled. Fleet inspection is required.'], 'note.txt', { type: 'text/plain' })
    const analysis = await extractDocument(file)
    expect(analysis.text).toContain('Fleet maintenance')
    expect(analysis.keywords[0]).toMatchObject({ word: 'fleet', count: 2 })
    expect(analysis.summary[0]).toContain('Fleet')
    expect(analysisReport(file.name, analysis, file.size)).toContain('OCR: not available')
    expect(analyzeText('')).toEqual({ keywords: [], summary: [] })
  })

  it('extracts text from a synthetic PDF and identifies image-only pages', async () => {
    const pdf = await PDFDocument.create()
    const page = pdf.addPage([400, 300])
    const font = await pdf.embedFont(StandardFonts.Helvetica)
    page.drawText('Synthetic fleet inspection report', { x: 40, y: 240, size: 14, font })
    const bytes = await pdf.save()
    const file = new File([new Uint8Array(bytes)], 'synthetic.pdf', { type: 'application/pdf' })
    const analysis = await extractDocument(file)
    expect(analysis.pages).toBe(1)
    expect(analysis.text).toContain('Synthetic fleet inspection report')
    expect(analysis.scanned).toBe(false)
    const blank = await PDFDocument.create()
    blank.addPage([400, 300])
    const empty = await extractDocument(new File([new Uint8Array(await blank.save())], 'blank.pdf', { type: 'application/pdf' }))
    expect(empty.scanned).toBe(true)
    expect(empty.summary).toEqual([])
  })
})
