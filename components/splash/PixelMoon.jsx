"use client"

import { useEffect, useRef } from 'react'
import { sunlight } from './lunar.mjs'

// Both originals already contain craters, dithering and a faint outer rim.
// Sample only the moon region. The small star chart is the same art at 40%.
const splash = {left:374, top:156, size:42, radius:17, step:1}
const chart = {left:1466, top:701, size:132, radius:48, step:4}
const chartStyle = {
  position:'absolute', left:chart.left / 1920 * 100 + '%', top:chart.top / 1440 * 100 + '%',
  width:chart.size / 1920 * 100 + '%', height:'auto', imageRendering:'pixelated'
}

function lightSprite(canvas, image, frame, moon) {
  const {left, top, size, radius, step} = frame
  const scale = frame === chart ? image.naturalWidth / 1920 : 1
  const ctx = canvas.getContext('2d', {willReadFrequently:true})
  if (!ctx) return
  ctx.imageSmoothingEnabled = false
  ctx.clearRect(0, 0, size, size)
  ctx.drawImage(image, left*scale, top*scale, size*scale, size*scale, 0, 0, size, size)
  if (moon.fraction === 1) return
  const pixels = ctx.getImageData(0, 0, size, size)
  const rgba = pixels.data
  const coord = n => ((Math.floor(n / step) + .5) * step - size / 2) / radius
  for (let i = 0; i < rgba.length; i += 4) {
    const x = coord(i / 4 % size)
    const y = coord(Math.floor(i / 4 / size))
    const value = rgba[i]
    const star = frame === chart
    if (star ? x*x + y*y > 1.85 || value < 40 || value === 255 : !rgba[i+3]) continue
    const rim = star ? value < 96 : rgba[i+3] < 255
    const lit = sunlight(x, y, moon)
    if (rim) {
      // Let the existing glow fall off with the lit area.
      rgba[i+3] = star ? 255 : Math.round(rgba[i+3] * (lit ? .35 + .65*moon.fraction : .07))
      if (!star || lit) continue
    }
    if (!lit) {
      // A little indigo earthshine keeps the original relief visible in shadow.
      const shade = Math.round(value * (rim ? .02 : .12))
      rgba[i] = (star ? 12 : 28) + shade
      rgba[i+1] = (star ? 6 : 27) + shade
      rgba[i+2] = (star ? 33 : 62) + shade
    } else if (!star) {
      // The source is darker at upper right. Lift its sunlit pixels slightly
      // so a waxing crescent stays readable against the blue night sky.
      const lift = (1 - moon.fraction) * .57
      for (let c = 0; c < 3; c++) rgba[i+c] += (246 - rgba[i+c]) * lift
    }
  }
  ctx.putImageData(pixels, 0, 0)
}

export default function PixelMoon({moon, background, className}) {
  const canvas = useRef(null)
  const frame = background ? chart : splash
  useEffect(() => {
    if (!moon || (background && moon.fraction === 1)) return
    let image
    if (background) image = background.current
    else {
      image = new Image()
      image.src = '/scenes/night-moon.webp'
    }
    const draw = () => lightSprite(canvas.current, image, frame, moon)
    image.addEventListener('load', draw)
    if (image.complete && image.naturalWidth) draw()
    return () => image.removeEventListener('load', draw)
  }, [moon, background, frame])
  if (!moon || (background && moon.fraction === 1)) return null
  return <canvas ref={canvas} width={frame.size} height={frame.size} className={className}
    data-moon={moon.name} data-light={moon.fraction} style={background ? chartStyle : undefined} />
}
