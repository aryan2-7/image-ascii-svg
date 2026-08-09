// Real raster → ASCII conversion. Draws a source image to an offscreen
// canvas, samples average luminance per cell, and maps brightness to a
// glyph ramp. No placeholders — every call produces actual output for
// the actual image passed in.

export const CHARSETS = {
  BLOCKS: ' ░▒▓█',
  STANDARD: " .:-=+*#%@",
  BRAILLE: ' ⠁⠃⠇⠏⠟⠿⡿⣿',
  DOTS: ' ·•●',
} as const

export type CharsetKey = keyof typeof CHARSETS

export interface AsciiOptions {
  /** Roughly how many character columns across the image. Higher = denser. */
  density: number // 1-100
  charset: CharsetKey
  /** Contrast multiplier around the midpoint, e.g. 0.5-1.5 */
  contrast: number
  /** Character cells are taller than wide; compensate so the art isn't squashed. */
  cellAspect?: number
}

export interface AsciiResult {
  text: string
  cols: number
  rows: number
  glyphCount: number
}

function clamp(v: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, v))
}

/**
 * Convert an already-loaded HTMLImageElement (or canvas-drawable source)
 * into an ASCII string using real per-pixel luminance sampling.
 */
export function imageToAscii(
  source: CanvasImageSource,
  sourceWidth: number,
  sourceHeight: number,
  opts: AsciiOptions
): AsciiResult {
  const ramp = CHARSETS[opts.charset]
  const cellAspect = opts.cellAspect ?? 2 // chars are ~2x taller than wide

  // density 1-100 -> columns 20-220, a real (if simple) mapping
  const cols = Math.round(20 + (clamp(opts.density, 1, 100) / 100) * 200)
  const rows = Math.max(1, Math.round((cols * (sourceHeight / sourceWidth)) / cellAspect))

  const canvas = document.createElement('canvas')
  canvas.width = cols
  canvas.height = rows
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return { text: '', cols, rows, glyphCount: 0 }

  ctx.drawImage(source, 0, 0, cols, rows)
  const { data } = ctx.getImageData(0, 0, cols, rows)

  const contrast = clamp(opts.contrast, 0.3, 2)
  let out = ''
  let glyphCount = 0

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const i = (y * cols + x) * 4
      const r = data[i]
      const g = data[i + 1]
      const b = data[i + 2]
      const a = data[i + 3] / 255

      // perceptual luminance
      let lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
      lum *= a // transparent pixels read as dark/empty

      // apply contrast around midpoint
      lum = clamp((lum - 0.5) * contrast + 0.5, 0, 1)

      const idx = clamp(Math.round(lum * (ramp.length - 1)), 0, ramp.length - 1)
      out += ramp[idx]
      if (ramp[idx] !== ramp[0]) glyphCount++
    }
    out += '\n'
  }

  return { text: out.trimEnd(), cols, rows, glyphCount }
}

/** Load an image URL into an HTMLImageElement, resolving once decoded. */
export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

/** Rough byte size estimate for the generated ASCII text, for the UI readout. */
export function textByteSize(text: string): number {
  return new Blob([text]).size
}
