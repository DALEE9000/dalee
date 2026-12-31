import { cos, line, rect, round, sin, smooth } from '../coast/pixels.mjs'
import { oval, poly } from '../city/paint.mjs'

const night = '#0b0920', hair = '#191432', violet = '#343058', blue = '#405b98'
const warm = '#b64e43', skin = '#ed8850', light = '#ffcb75', edge = '#fff1ac'

function head(g, lift, t) {
  // Pivot the whole profile around the ear, snapping the vertices before
  // drawing so the frames, eye and hairline stay together through the turn.
  const angle = 0.24 - 0.43 * lift
  // About 35 sprite pixels from crown to chin, against a 50-pixel upper arm.
  const scale = 2 / 3
  const c = scale * cos(angle), s = scale * sin(angle)
  const pivot = ([u, v]) => [round(c * u - s * v), round(s * u + c * v)]
  const fill = (color, points) => poly(g, color, points.map(pivot))
  function stroke(color, ...points) {
    let [x, y] = pivot(points[0])
    for (const p of points.slice(1)) {
      const [u, v] = pivot(p)
      line(g, color, x, y, u, v)
      x = u
      y = v
    }
  }

  g.save()
  g.translate(round(11 - lift * 7), -74)
  const peach = '#ffad6f', shade = '#963d43', ink = '#29162b'

  // Forehead, bridge, lips and jaw in silhouette. Keep the plane below
  // the cheekbone in warm shadow against the light from the window.
  fill(warm, [[-14, -14], [17, -20], [21, -11], [22, -5], [21, -2], [27, 5],
    [26, 6], [23, 7], [23, 10], [22, 13], [22, 17], [19, 21], [15, 21],
    [2, 16], [-3, 11], [-10, 13]])
  fill(skin, [[1, -10], [16, -18], [20, -13], [21, -4], [20, -1],
    [26, 5], [21, 7], [23, 10], [21, 13], [22, 17], [19, 20], [15, 19],
    [6, 12], [4, 5], [0, 3]])
  fill(peach, [[10, -13], [19, -15], [22, -5], [16, -7], [10, -5]])
  fill(peach, [[8, 5], [18, 1], [22, 6], [19, 9], [13, 8]])
  fill(peach, [[18, 14], [22, 14], [22, 17], [19, 20], [16, 18]])
  stroke(light, [19, -15], [22, -5], [21, -2])
  stroke(edge, [21, -2], [27, 5], [25, 6])
  stroke(shade, [21, 6], [23, 7], [25, 6])
  stroke(light, [23, 7], [23, 10], [22, 13], [22, 17], [19, 20], [16, 20])
  stroke(shade, [1, 14], [5, 17], [15, 21], [19, 21])
  const smile = round(lift * 2)
  stroke('#643040', [15, 11 - smile], [18, 12], [22, 11])
  stroke('#ffcf88', [19, 14], [21, 13])

  // Close-cut temples and a swept quiff. Indigo reflected light on the
  // back contrasts with the thin gold edge facing the Sun.
  fill(night, [[-15, 14], [-20, 8], [-23, -2], [-22, -13], [-18, -21], [-11, -25],
    [-5, -26], [2, -30], [11, -31], [9, -29], [19, -30], [25, -27], [22, -26],
    [27, -23], [26, -18], [22, -14], [20, -10], [17, -16], [10, -14], [8, -10],
    [6, -8], [6, 2], [4, 3], [1, -1], [-3, 2], [-4, 8], [-9, 13]])
  fill(hair, [[-20, -2], [-20, -15], [-11, -22], [-3, -23], [6, -28], [17, -29],
    [23, -25], [15, -26], [8, -24], [20, -24], [24, -21], [22, -17], [18, -21],
    [11, -20], [1, -15], [-8, -14], [-15, -8]])
  fill('#282143', [[-20, -10], [-16, -18], [-8, -21], [-4, -20], [-9, -18],
    [1, -19], [12, -23], [6, -19], [-5, -15], [-12, -15]])
  stroke(violet, [-21, -8], [-17, -17], [-12, -20], [-6, -21])
  stroke(violet, [-8, -17], [0, -20], [7, -25], [14, -26])
  stroke(violet, [-16, 4], [-18, -4], [-15, -10])
  stroke('#786ca3', [-21, -5], [-21, -13], [-17, -20], [-12, -23])
  stroke('#793a46', [-4, -25], [5, -29], [17, -28], [22, -26], [25, -21], [22, -16])
  stroke('#b4614c', [4, -21], [13, -24], [19, -23], [22, -21])
  stroke(light, [0, -29], [10, -31], [8, -29], [18, -30], [24, -27])
  stroke(edge, [23, -26], [27, -23], [26, -18], [22, -14], [20, -11])
  stroke(warm, [8, -13], [15, -16], [17, -16])
  oval(g, shade, 0, 1, 3, 4)
  oval(g, skin, 0, 1, 2, 3)
  stroke(warm, [-2, 2], [-1, 0], [1, 0], [0, 3], [1, 4])

  // The glint tracks the outside of the round frame, clear of the eye.
  stroke(ink, [10, -7], [14, -9], [19, -8], [20, -7])
  const blink = (t + 1.7) % 4 < 0.14
  const gaze = round(1 - lift)
  if (!blink) {
    stroke('#fff2cf', [14, 0], [18, 0])
    stroke('#ffdfaf', [15, 1], [18, 1])
    const [x, y] = pivot([18, gaze])
    rect(g, night, x - 1, y - 1, 2, 3)
    rect(g, edge, x - 1, y)
  }
  stroke(ink, [13, -1], [16, blink ? 0 : -2], [19, -1])
  stroke(ink, [-2, -3], [10, -2], [12, -4], [19, -5], [23, -3], [24, 1],
    [22, 4], [18, 6], [14, 5], [11, 2], [10, -2])
  stroke('#8d4b42', [0, -2], [9, -1])
  stroke(edge, [20, -5], [23, -4])
  stroke(light, [22, -2], [21, 1])
  if (lift > 0.7) stroke(edge, [23, -5], [23, -2])
  g.restore()
}

function chair(g) {
  // An open wooden back keeps the chair distinct from the blue shirt.
  for (const x of [-34, -26, -18, -10, -2, 6]) {
    const post = x === -34 || x === 6
    const w = post ? 5 : 3
    rect(g, night, x, -1, w, post ? g.canvas.height : 49)
    rect(g, '#402037', x + w - 2, 1, 2, 44)
    rect(g, '#7f3c42', x + w - 1, 2, 1, 30)
    if (post) rect(g, '#2f1b32', x + 3, 51, 2, 39)
  }
  poly(g, night, [[-37, -7], [-33, -12], [-20, -15], [0, -15], [12, -12],
    [13, -1], [9, 2], [-30, 2], [-37, 5]])
  poly(g, '#532339', [[-36, -7], [-31, -11], [-18, -13], [1, -13], [11, -11],
    [11, -1], [-27, -1], [-36, 2]])
  line(g, '#a55950', -34, -10, -20, -14)
  line(g, '#c07054', -20, -14, 0, -14)
  line(g, '#f49e64', 0, -14, 11, -11)
  rect(g, '#914244', 11, -10, 1, 9)
  rect(g, '#321933', -30, -5, 36, 2)
  rect(g, night, -37, 44, 55, 8)
  rect(g, '#4c263c', -36, 45, 53, 2)
}

export function reader(g, seat, t, lift) {
  const breath = round(sin(t * Math.PI / 2) - lift * 2)
  g.save()
  g.translate(seat, 0)
  poly(g, night, [[-23, 14], [10, 14], [20, 31], [19, 46], [-25, 46]])
  for (const x of [-19, 5]) {
    poly(g, '#09071b', [[x, 39], [x + 15, 39], [x + 12, 90], [x + 3, 90]])
    line(g, '#211631', x + 14, 46, x + 12, 70)
  }
  // A rolled-up blue shirt. The neck, nearer shoulder and wrist occlude
  // each other in the same order even as he leans back.
  g.save()
  g.translate(0, -5)
  const nape = round(2 - 6 * lift)
  const jaw = nape + 13
  poly(g, '#863745', [[nape, -71], [jaw, -71], [11, -58], [14, -52],
    [-9, -51], [nape - 1, -62]])
  poly(g, warm, [[jaw, -66], [11, -58], [14, -54], [3, -55], [jaw - 4, -62]])
  line(g, skin, jaw, -64, 11, -58)
  head(g, lift, t)
  poly(g, '#171a3a', [[-23, 25], [-21, -4], [-26, -35 + breath], [-24, -43 + breath],
    [-7, -52 + breath], [12, -53 + breath], [20, -43 + breath],
    [10, -24], [8, -7], [10, 26]])
  poly(g, '#263667', [[-25, -35 + breath], [-23, -42 + breath], [-7, -51 + breath],
    [14, -49 + breath], [9, -37], [4, -26], [-7, -14], [-3, -23],
    [-14, -31], [-8, -21], [-21, -25], [-21, -17]])
  line(g, blue, -24, -43 + breath, -9, -51 + breath)
  line(g, '#675f9c', -26, -35 + breath, -24, -43 + breath)
  line(g, blue, -25, -24, -22, -10)
  line(g, '#344d88', -21, -41 + breath, -6, -45 + breath)
  line(g, '#344d88', -6, -45 + breath, 10, -45 + breath)
  line(g, '#202952', -18, -30, -10, -24)
  line(g, '#2d3966', -18, -15, -8, -11)
  // A turned collar lit along its top seam.
  poly(g, blue, [[-11, -49 + breath], [-7, -58 + breath], [11, -57 + breath],
    [19, -45 + breath], [8, -50 + breath]])
  poly(g, '#6278aa', [[7, -54 + breath], [11, -57 + breath], [19, -45 + breath],
    [14, -49 + breath]])
  line(g, '#92a5cf', -7, -58 + breath, 11, -57 + breath)
  line(g, light, 11, -57 + breath, 18, -47 + breath)
  line(g, night, -11, -49 + breath, 8, -50 + breath)
  g.restore()
  // The sleeve angles away from the waist, with the desktop visible
  // between the body and the bent elbow.
  poly(g, '#203061', [[6, -40 + breath], [10, -50 + breath], [16, -54 + breath],
    [22, -48 + breath], [28, -24], [30, -14], [17, -10], [14, -23]])
  poly(g, '#344d88', [[9, -40 + breath], [12, -50 + breath], [17, -53 + breath],
    [22, -47 + breath], [27, -25], [21, -20], [15, -21], [20, -24]])
  poly(g, '#5765a0', [[14, -51 + breath], [18, -52 + breath], [22, -45 + breath],
    [26, -27], [20, -32], [17, -41], [21, -38]])
  line(g, '#7895bf', 16, -50 + breath, 20, -46 + breath)
  line(g, light, 15, -54 + breath, 22, -48 + breath)
  line(g, '#fc9463', 22, -48 + breath, 28, -21)
  const pen = t % 2
  const stroke = smooth(0, 1.65, pen) - smooth(1.65, 2, pen)
  const hand = round(54 + 10 * stroke * (1 - lift))
  const y = round(-5 + (1 - lift) * (sin(7 * Math.PI * t) - 2 * sin(Math.PI * smooth(1.65, 2, pen))) - 4 * lift)
  poly(g, warm, [[16, -13], [29, -14], [32, -8], [hand - 6, y - 4], [hand, y],
    [38, 2], [23, 4], [19, 1]])
  poly(g, skin, [[24, -11], [29, -12], [33, -8], [hand - 6, y - 4], [hand, y - 1],
    [35, -1], [27, -1]])
  poly(g, '#5e75a4', [[14, -19], [28, -22], [31, -13], [16, -10]])
  line(g, '#95a1bd', 15, -17, 28, -20)
  line(g, light, 28, -22, 30, -14)
  line(g, '#ffe7a4', 32, -8, hand - 6, y - 5)
  line(g, night, hand + 4, y + 1, hand - 4, y - 16)
  line(g, '#394378', hand + 4, y - 1, hand - 3, y - 16)
  rect(g, light, hand - 4, y - 16, 2, 2)
  oval(g, skin, hand - 3, y - 4, 4, 4)
  line(g, light, hand - 6, y - 8, hand, y - 8)
  rect(g, light, hand, y - 7, 3, 3)
  rect(g, warm, hand - 1, y - 4, 4)
  chair(g)
  g.restore()
}
