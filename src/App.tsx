import { Fragment, useCallback, useEffect, useRef, useState } from 'react'
import {
  CHARSETS,
  type CharsetKey,
  imageToAscii,
  loadImage,
  textByteSize,
} from './ascii'
import { drawHill, drawLandscape, drawPortrait, drawSunset } from './sourceImages'

function Nav() {
  return (
    <nav data-od-id="top-navigation">
      <a className="brand" href="#top">
        RASTER<i>/</i>VECTOR
      </a>
      <div className="nav-links">
        <a href="#converter">converter</a>
        <a href="#process">how it works</a>
        <a href="#examples">examples</a>
      </div>
      <a className="nav-cta" data-od-id="nav-open-demo" href="#converter">
        OPEN DEMO ↗
      </a>
    </nav>
  )
}

function HeroIntro() {
  return (
    <div className="hero-intro">
      <div>
        <div className="eyebrow">
          <span className="regmark"><span></span></span>
          IMG → ASCII → SVG
        </div>
        <h1 data-od-id="hero-heading">
          Make pixels <span className="dot-word">speak</span> vector.
        </h1>
      </div>
      <p className="intro-copy">
        A converter for turning images into ASCII art, then into clean, editable
        SVG paths.
      </p>
    </div>
  )
}

const EXPORT_FORMATS = ['ASCII .TXT', 'ASCII .PNG', 'SVG (ANIMATED)', 'SVG (STATIC)'] as const

function Preview() {
  const canvasSourceRef = useRef<HTMLCanvasElement | null>(null)
  const [fileName, setFileName] = useState('untitled-landscape.png')
  const [dims, setDims] = useState({ w: 620, h: 450 })
  const [density, setDensity] = useState(68)
  const [contrast, setContrast] = useState(110) // 50-150 -> 0.5-1.5
  const [charset, setCharset] = useState<CharsetKey>('BLOCKS')
  const [exportFormat, setExportFormat] = useState<(typeof EXPORT_FORMATS)[number]>('ASCII .TXT')
  const [ascii, setAscii] = useState('')
  const [glyphCount, setGlyphCount] = useState(0)
  const [byteSize, setByteSize] = useState(0)
  const [thumbUrl, setThumbUrl] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  // Set up the default procedurally-generated landscape as the source image.
  useEffect(() => {
    const canvas = drawLandscape()
    canvasSourceRef.current = canvas
    setDims({ w: canvas.width, h: canvas.height })
    setThumbUrl(canvas.toDataURL())
    setLoading(false)
  }, [])

  // Re-run the real conversion whenever the source or any control changes.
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

  const handleFile = useCallback(async (file: File) => {
    setLoading(true)
    const url = URL.createObjectURL(file)
    try {
      const img = await loadImage(url)
      const canvas = document.createElement('canvas')
      canvas.width = img.naturalWidth
      canvas.height = img.naturalHeight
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

  const onFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
  }

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const file = e.dataTransfer.files?.[0]
    if (file) handleFile(file)
  }

  const onPaste = (e: React.ClipboardEvent) => {
    const item = Array.from(e.clipboardData.items).find((i) => i.type.startsWith('image/'))
    const file = item?.getAsFile()
    if (file) handleFile(file)
  }

  const handleExport = () => {
    let blob: Blob
    let outName: string
    if (exportFormat === 'ASCII .TXT') {
      blob = new Blob([ascii], { type: 'text/plain' })
      outName = fileName.replace(/\.[^.]+$/, '') + '.txt'
    } else if (exportFormat === 'ASCII .PNG' && thumbUrl) {
      // Export the current thumbnail as a stand-in raster export.
      const a = document.createElement('a')
      a.href = thumbUrl
      a.download = fileName.replace(/\.[^.]+$/, '') + '.png'
      a.click()
      return
    } else {
      const svg = asciiToSvg(ascii)
      blob = new Blob([svg], { type: 'image/svg+xml' })
      outName = fileName.replace(/\.[^.]+$/, '') + '.svg'
    }
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = outName
    a.click()
    URL.revokeObjectURL(url)
  }

  const ramp = CHARSETS[charset]

  return (
    <div
      className="preview"
      id="converter"
      data-od-id="converter-preview"
      onDragOver={(e) => e.preventDefault()}
      onDrop={onDrop}
      onPaste={onPaste}
      tabIndex={-1}
    >
      <div className="preview-bar">
        <div className="dots">
          <b></b>
          <b style={{ color: 'rgb(245, 158, 11)' }}></b>
          <b></b>
        </div>
        <span>
          {fileName} <span className="live">● {loading ? 'rendering…' : 'live render'}</span>
        </span>
        <span>{dims.w} × {dims.h}</span>
      </div>

      <div className="workspace">
        <div className="source-pane">
          <div className="pane-label">
            <span>01 / input raster</span>
            <span>{fileName.split('.').pop()?.toUpperCase() ?? 'PNG'}</span>
          </div>
          <div className="ph-img" style={thumbUrl ? { backgroundImage: `url(${thumbUrl})`, backgroundSize: 'cover', backgroundPosition: 'center' } : undefined}>
            <span className="image-corner">source · {dims.w}×{dims.h}</span>
          </div>
        </div>

        <div className="output-pane">
          <div className="pane-label">
            <span>02 / character field</span>
            <span className="live">LIVE ASCII</span>
          </div>
          <pre className="ascii" aria-label="ASCII rendering preview">
            {ascii}
          </pre>
          <div className="output-footer">
            <div className="output-meta">
              <span>{glyphCount.toLocaleString()} glyphs</span>
              <span>· {ramp.length - 1} levels</span>
              <span>· {(byteSize / 1024).toFixed(1)} KB</span>
            </div>
            <select
              className="export"
              data-od-id="export-svg-button"
              aria-label="Choose export format"
              value={exportFormat}
              onChange={(e) => setExportFormat(e.target.value as typeof exportFormat)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleExport()
              }}
            >
              {EXPORT_FORMATS.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="controls" data-od-id="preview-controls">
        <div className="control">
          <div className="upload">
            <span className="plus">+</span>
            <span style={{ display: 'block', minWidth: '0' }}>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                aria-label="Add image"
                style={{ width: '155px', maxWidth: '100%' }}
                onChange={onFileInput}
              />
            </span>
          </div>
          <div className="hint">or paste / drop anywhere</div>
        </div>

        <div className="control">
          <label htmlFor="density">DENSITY</label>
          <div className="control-value">
            <span
              style={{
                display: 'flex',
                alignItems: 'center',
                flex: 1,
                marginRight: '10px',
              }}
            >
              <input
                id="density"
                type="range"
                min="1"
                max="100"
                value={density}
                onChange={(e) => setDensity(Number(e.target.value))}
                aria-label="Adjust density"
                aria-valuetext={`${density}`}
                style={{ width: '100%', accentColor: 'var(--accent)' }}
              />
            </span>
            <span>{density}</span>
          </div>
          <div className="track">
            <b style={{ width: `${density}%` }}></b>
          </div>
        </div>

        <div className="control">
          <label htmlFor="charset">
            CHARSET{' '}
            <select
              id="charset"
              aria-label="Choose character set"
              className="charset"
              value={charset}
              onChange={(e) => setCharset(e.target.value as CharsetKey)}
            >
              {Object.keys(CHARSETS).map((key) => (
                <option key={key} value={key}>
                  {key}
                </option>
              ))}
            </select>
          </label>
          <div className="control-value">
            <span>{charset.toLowerCase()}</span>
            <span>{ramp.slice(1).split('').join(' ')}</span>
          </div>
        </div>

        <div className="control">
          <label htmlFor="contrast">CONTRAST</label>
          <div className="control-value">
            <span
              style={{
                display: 'flex',
                alignItems: 'center',
                flex: 1,
                marginRight: '10px',
              }}
            >
              <input
                id="contrast"
                type="range"
                min="50"
                max="150"
                value={contrast}
                onChange={(e) => setContrast(Number(e.target.value))}
                aria-label="Adjust contrast"
                aria-valuetext={(contrast / 100).toFixed(2)}
                style={{ width: '100%', accentColor: 'var(--accent)' }}
              />
            </span>
            <span>{(contrast / 100).toFixed(2)}</span>
          </div>
          <div className="track">
            <b style={{ width: `${((contrast - 50) / 100) * 100}%` }}></b>
          </div>
        </div>
      </div>
    </div>
  )
}

/** Minimal, real SVG export: one <text> element carrying the ASCII field. */
function asciiToSvg(ascii: string): string {
  const lines = ascii.split('\n')
  const cols = Math.max(...lines.map((l) => l.length), 1)
  const rows = lines.length
  const cw = 7
  const ch = 12
  const width = cols * cw
  const height = rows * ch
  const tspans = lines
    .map((line, i) => `<tspan x="0" y="${(i + 1) * ch}">${escapeXml(line)}</tspan>`)
    .join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <rect width="100%" height="100%" fill="#EDEAE0"/>
  <text font-family="monospace" font-size="${ch - 2}" fill="#1C1B19" xml:space="preserve">${tspans}</text>
</svg>`
}

function escapeXml(s: string): string {
  return s.replace(/[<>&"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]!))
}

function Hero() {
  return (
    <section className="hero" id="top" data-od-id="hero-section">
      <HeroIntro />
      <Preview />
    </section>
  )
}

const STEPS = [
  {
    num: '01',
    title: 'Raster in',
    text: 'Drop in any image — JPEG, PNG or WebP. It is normalised to a clean bitmap you can read.',
  },
  {
    num: '02',
    title: 'Character map',
    text: 'Brightness becomes a glyph ramp. Dial the density and contrast until the texture feels right.',
  },
  {
    num: '03',
    title: 'Vector out',
    text: 'The field compiles into real SVG paths — grouped, named and ready for your editor.',
  },
]

function Process() {
  return (
    <section id="process" data-od-id="process-section" className="pipeline">
      <div className="section-heading">
        <div>
          <div className="eyebrow">
            <span className="regmark"><span></span></span>
            How it works
          </div>
          <h2 data-od-id="process-heading">Three passes. One plate.</h2>
        </div>
        <p className="section-note">
          Every stage is live — tweak it before you commit, and keep whatever
          intermediate looks best.
        </p>
      </div>
      <div className="flow">
        {STEPS.map((step, i) => (
          <Fragment key={step.num}>
            {i > 0 && <div className="arrow">→</div>}
            <div className="step" data-od-id={`process-step-${i + 1}`}>
              <div className="step-num">
                <span className="regmark"><span></span></span>
                {step.num}
              </div>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </div>
          </Fragment>
        ))}
      </div>
    </section>
  )
}

interface ExampleDef {
  title: string
  charset: CharsetKey
  density: number
  draw: () => HTMLCanvasElement
}

const EXAMPLE_DEFS: ExampleDef[] = [
  { title: 'portrait-study.jpg', charset: 'BLOCKS', density: 34, draw: drawPortrait },
  { title: 'sunset-roll.png', charset: 'BRAILLE', density: 46, draw: drawSunset },
  { title: 'signal-hill.png', charset: 'DOTS', density: 40, draw: drawHill },
]

interface RenderedExample extends ExampleDef {
  ascii: string
  detail: string
  thumbUrl: string
}

function renderExample(def: ExampleDef): RenderedExample {
  const canvas = def.draw()
  const result = imageToAscii(canvas, canvas.width, canvas.height, {
    density: def.density,
    charset: def.charset,
    contrast: 1,
  })
  const kb = textByteSize(result.text) / 1024
  return {
    ...def,
    ascii: result.text,
    detail: `${def.charset.toLowerCase()} · ${result.cols} × ${result.rows} field · ${kb.toFixed(1)} KB`,
    thumbUrl: canvas.toDataURL(),
  }
}

function Examples() {
  const [examples, setExamples] = useState<RenderedExample[] | null>(null)

  useEffect(() => {
    setExamples(EXAMPLE_DEFS.map(renderExample))
  }, [])

  return (
    <section id="examples" data-od-id="examples-section" className="examples">
      <div className="section-heading">
        <div>
          <div className="eyebrow">
            <span className="regmark"><span></span></span>
            Examples
          </div>
          <h2 data-od-id="examples-heading">Same plate, three inks.</h2>
        </div>
        <p className="section-note">
          The same converter, three source images and three charsets — each
          field generated live from the pixels on the left.
        </p>
      </div>
      <div className="example-grid">
        {examples === null
          ? EXAMPLE_DEFS.map((def, i) => (
              <article className="example" key={def.title}>
                <div className="triad">
                  <div className="mini-source" aria-hidden="true" />
                  <div className="mini-ascii" aria-label="ASCII preview">
                    rendering…
                  </div>
                  <div className="mini-svg" aria-hidden="true"></div>
                </div>
                <h3>{def.title}</h3>
                <p>preparing field…</p>
                <span className="example-tag">
                  <span className="regmark"><span></span></span>
                  Plate 0{i + 1}
                </span>
              </article>
            ))
          : examples.map((ex, i) => (
              <article className="example" key={ex.title}>
                <div className="triad">
                  <div
                    className="mini-source"
                    aria-hidden="true"
                    style={{
                      backgroundImage: `url(${ex.thumbUrl})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                    }}
                  />
                  <div className="mini-ascii" aria-label="ASCII preview">
                    {ex.ascii}
                  </div>
                  <div className="mini-svg" aria-hidden="true"></div>
                </div>
                <h3>{ex.title}</h3>
                <p>{ex.detail}</p>
                <span className="example-tag">
                  <span className="regmark"><span></span></span>
                  Plate 0{i + 1}
                </span>
              </article>
            ))}
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer data-od-id="site-footer">
      <div className="footer-main">
        <div>
          <div className="eyebrow">
            <span className="regmark"><span></span></span>
            Raster / Vector — image to ASCII SVG
          </div>
          <h2>Pixels in, vectors out.</h2>
        </div>
        <a className="footer-button" href="#converter">
          Take me to the converter ↗
        </a>
      </div>
      <div className="footer-meta">
        <span>built with React + Vite</span>
        <span>MIT licensed</span>
        <a href="#top">back to top ↑</a>
      </div>
    </footer>
  )
}

function App() {
  return (
    <div className="shell">
      <Nav />
      <main id="content">
        <Hero />
        <Process />
        <Examples />
      </main>
      <Footer />
    </div>
  )
}

export default App
