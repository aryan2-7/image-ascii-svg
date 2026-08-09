// Procedurally-drawn source images so the "examples" section runs the
// real ASCII conversion against real pixel data, without depending on
// external image assets. Each function returns a canvas that can be
// fed straight into imageToAscii().

function makeCanvas(w: number, h: number): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!
  return { canvas, ctx }
}

/** A simple portrait-like bust silhouette with a radial light source. */
export function drawPortrait(): HTMLCanvasElement {
  const { canvas, ctx } = makeCanvas(300, 300)
  const grad = ctx.createRadialGradient(150, 110, 20, 150, 150, 220)
  grad.addColorStop(0, '#f2ede2')
  grad.addColorStop(1, '#14110d')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 300, 300)

  ctx.fillStyle = '#0c0a08'
  // shoulders
  ctx.beginPath()
  ctx.ellipse(150, 260, 110, 80, 0, Math.PI, 0)
  ctx.fill()
  // head
  ctx.beginPath()
  ctx.ellipse(150, 140, 62, 74, 0, 0, Math.PI * 2)
  ctx.fill()
  return canvas
}

/** A sunset: gradient sky with a bright sun disc and a horizon line. */
export function drawSunset(): HTMLCanvasElement {
  const { canvas, ctx } = makeCanvas(300, 170)
  const sky = ctx.createLinearGradient(0, 0, 0, 170)
  sky.addColorStop(0, '#241a12')
  sky.addColorStop(0.55, '#8a4a2a')
  sky.addColorStop(1, '#e8b06a')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, 300, 170)

  const sun = ctx.createRadialGradient(150, 110, 4, 150, 110, 60)
  sun.addColorStop(0, '#fff6e0')
  sun.addColorStop(1, 'rgba(255,246,224,0)')
  ctx.fillStyle = sun
  ctx.beginPath()
  ctx.arc(150, 110, 60, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#120c08'
  ctx.fillRect(0, 150, 300, 20)
  return canvas
}

/** A hill silhouette against a flat dawn sky. */
export function drawHill(): HTMLCanvasElement {
  const { canvas, ctx } = makeCanvas(320, 176)
  const sky = ctx.createLinearGradient(0, 0, 0, 176)
  sky.addColorStop(0, '#dfe6e6')
  sky.addColorStop(1, '#9fb3b3')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, 320, 176)

  ctx.fillStyle = '#1a2323'
  ctx.beginPath()
  ctx.moveTo(0, 176)
  ctx.lineTo(0, 120)
  ctx.quadraticCurveTo(80, 40, 160, 100)
  ctx.quadraticCurveTo(230, 150, 320, 90)
  ctx.lineTo(320, 176)
  ctx.closePath()
  ctx.fill()
  return canvas
}

/** The landscape used in the main live-preview panel: mountains + sun ring. */
export function drawLandscape(): HTMLCanvasElement {
  const { canvas, ctx } = makeCanvas(620, 450)
  const sky = ctx.createLinearGradient(0, 0, 0, 450)
  sky.addColorStop(0, '#a9c1c4')
  sky.addColorStop(1, '#4c6668')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, 620, 450)

  // diagonal bands
  ctx.fillStyle = 'rgba(120,150,150,0.35)'
  ctx.beginPath()
  ctx.moveTo(0, 450)
  ctx.lineTo(620, 0)
  ctx.lineTo(620, 120)
  ctx.lineTo(80, 450)
  ctx.closePath()
  ctx.fill()

  // sun ring
  ctx.strokeStyle = '#e9c98a'
  ctx.lineWidth = 6
  ctx.beginPath()
  ctx.arc(310, 235, 90, 0, Math.PI * 2)
  ctx.stroke()

  // mountains
  ctx.fillStyle = '#171a1c'
  ctx.beginPath()
  ctx.moveTo(0, 450)
  ctx.lineTo(120, 260)
  ctx.lineTo(230, 400)
  ctx.lineTo(340, 200)
  ctx.lineTo(460, 380)
  ctx.lineTo(560, 300)
  ctx.lineTo(620, 400)
  ctx.lineTo(620, 450)
  ctx.closePath()
  ctx.fill()

  return canvas
}
