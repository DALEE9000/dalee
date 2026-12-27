import { rect, round } from '../coast/pixels.mjs'
import { oval } from './paint.mjs'

// Small enamel signs, drawn without depending on fonts in the worker.
const alphabet = {
  A: [14,17,17,31,17,17,17], B: [30,17,17,30,17,17,30],
  C: [15,16,16,16,16,16,15], D: [30,17,17,17,17,17,30],
  E: [31,16,16,30,16,16,31], G: [15,16,16,23,17,17,14],
  L: [16,16,16,16,16,16,31], N: [17,25,25,21,19,19,17],
  O: [14,17,17,17,17,17,14], P: [30,17,17,30,16,16,16],
  R: [30,17,17,30,20,18,17], S: [15,16,16,14,1,1,30],
  T: [31,4,4,4,4,4,4], U: [17,17,17,17,17,17,14],
  W: [17,17,17,21,21,27,17], Y: [17,17,10,4,4,4,4],
  2: [14,17,1,2,4,8,31], 4: [2,6,10,18,31,2,2],
  5: [31,16,16,30,1,1,30], 6: [14,16,16,30,17,17,14],
  7: [31,1,2,4,4,8,8],
}

export function lettering(g, label, x, y, scale = 1, color = '#fffcdf') {
  let start = round(x - (label.length * 6 - 1) * scale / 2)
  for (const c of label) {
    alphabet[c]?.forEach((row, j) => {
      for (let i = 0; i < 5; i++)
        if (row & (16 >> i)) rect(g, color, start + i * scale, y + j * scale, scale, scale)
    })
    start += 6 * scale
  }
}

export function route(g, n, x, y) {
  oval(g, n === 7 ? '#ab40bc' : '#008553', x, y, 7)
  lettering(g, String(n), x, y - 3)
}
