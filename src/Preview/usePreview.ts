import { useState, useCallback, useEffect, useRef } from 'react'
import { imageToAscii, loadImage, textByteSize, asciiToSvg, asciiToPng } from '../ascii'
import { drawLandscape } from '../sourceImages'
import type { CharsetKey } from '../ascii'

export interface PreviewState {
  fileName: string
  dims: { w: number; h: number }
  density: number
  contrast: number
  charset: CharsetKey
  exportFormat: string
  ascii: string
  glyphCount: number
  byteSize: number
  thumbUrl: string | null
  loading: boolean
  fileInputRef: React.RefObject<HTMLInputElement | null>
  onFile: (file: File) => Promise<void>
  onExport: () => void
  onFormatChange: (format: string) => void
  onDensityChange: (density: number) => void
  onContrastChange: (contrast: number) => void
  onCharsetChange: (charset: CharsetKey) => void
}

function makeCanvas(w: number, h: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  return canvas
}

export function usePreview(): PreviewState {
  const [fileName, setFileName] = useState('untitled-landscape.png')
  const [dims, setDims] = useState({ w: 620, h: 450 })
  const [density, setDensity] = useState(68)
  const [contrast, setContrast] = useState(110)
  const [charset, setCharset] = useState<CharsetKey>('BLOCKS')
  const [exportFormat, setExportFormat] = useState('ASCII .TXT')
  const [ascii, setAscii] = useState('')
  const [glyphCount, setGlyphCount] = useState(0)
  const [byteSize, setByteSize] = useState(0)
  const [thumbUrl, setThumbUrl] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const canvasSourceRef = useRef<HTMLCanvasElement | null>(null)

  const handleFile = useCallback(async (file: File) => {
    if (!file.type.startsWith('image/')) return
    setLoading(true)
    const url = URL.createObjectURL(file)
    try {
      const img = await loadImage(url)
      const canvas = makeCanvas(img.naturalWidth, img.naturalHeight)
      const ctx = canvas.getContext('2d')!
      ctx.drawImage(img, 0, 0)
      canvasSourceRef.current = canvas
      setDims({ w: canvas.width, h: canvas.height })
      setThumbUrl(canvas.toDataURL())
      setFileName(file.name)
    } finally {
      setLoading(false)
      URL.revokeObjectURL(url)
    }
  }, [])

  const loadDefault = useCallback(async () => {
    setLoading(true)
    try {
      const sourceCanvas = drawLandscape()
      canvasSourceRef.current = sourceCanvas
      setDims({ w: sourceCanvas.width, h: sourceCanvas.height })
      setThumbUrl(sourceCanvas.toDataURL())
      setFileName('untitled-landscape.png')
    } catch (err) {
      console.error('Failed to load default image:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  // Load the default source once on mount so the preview is never empty.
  useEffect(() => {
    loadDefault()
  }, [loadDefault])

  // Accept pasted or dropped image files anywhere in the window.
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData ? Array.from(e.clipboardData.items) : []
      const file = items.find((i) => i.type.startsWith('image/'))?.getAsFile()
      if (file) handleFile(file)
    }
    const onDrop = (e: DragEvent) => {
      e.preventDefault()
      const file = e.dataTransfer?.files?.[0]
      if (file) handleFile(file)
    }
    const onDragOver = (e: DragEvent) => e.preventDefault()
    window.addEventListener('paste', onPaste)
    window.addEventListener('drop', onDrop)
    window.addEventListener('dragover', onDragOver)
    return () => {
      window.removeEventListener('paste', onPaste)
      window.removeEventListener('drop', onDrop)
      window.removeEventListener('dragover', onDragOver)
    }
  }, [handleFile])

  // Re-run conversion whenever source or controls change.
  useEffect(() => {
    const source = canvasSourceRef.current
    if (!source) return
    const result = imageToAscii(source, dims.w, dims.h, {
      density,
      charset,
      contrast: contrast / 100,
    })
    setAscii(result.text)
    setGlyphCount(result.glyphCount)
    setByteSize(textByteSize(result.text))
  }, [dims, density, contrast, charset])

  const handleExport = () => {
    const stem = fileName.replace(/\.[^.]+$/, '')
    const download = (href: string, ext: string, type: string) => {
      const a = document.createElement('a')
      a.href = href
      a.download = `${stem}.${ext}`
      a.click()
      if (type === 'blob') URL.revokeObjectURL(href)
    }

    if (exportFormat === 'ASCII .TXT') {
      const url = URL.createObjectURL(new Blob([ascii], { type: 'text/plain' }))
      download(url, 'txt', 'blob')
      return
    }
    if (exportFormat === 'ASCII .PNG') {
      download(asciiToPng(ascii), 'png', 'data')
      return
    }
    const url = URL.createObjectURL(new Blob([asciiToSvg(ascii)], { type: 'image/svg+xml' }))
    download(url, 'svg', 'blob')
  }

  return {
    fileName,
    dims,
    density,
    contrast,
    charset,
    exportFormat,
    ascii,
    glyphCount,
    byteSize,
    thumbUrl,
    loading,
    fileInputRef,
    onFile: handleFile,
    onExport: handleExport,
    onFormatChange: (format: string) => setExportFormat(format),
    onDensityChange: (d: number) => setDensity(d),
    onContrastChange: (c: number) => setContrast(c),
    onCharsetChange: (c: CharsetKey) => setCharset(c),
  }
}