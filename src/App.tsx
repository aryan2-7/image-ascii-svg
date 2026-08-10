import { Fragment, useEffect, useState } from 'react'
import { type CharsetKey, imageToAscii, textByteSize } from './ascii'
import { drawHill, drawPortrait, drawSunset } from './sourceImages'
import { Preview } from './Preview/Preview'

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
