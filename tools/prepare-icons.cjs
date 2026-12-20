// Run node tools/prepare-icons.cjs to regenerate the tab and touch icons.
const fs = require('node:fs')
const path = require('node:path')
const sharp = require('sharp')

// The Library's calico, drawn on the browser's smallest tab grid.
const cat = [
  '.##..........##.',
  '.#c#........#b#.',
  '.#cc#......#vb#.',
  '.#cpc######vpb#.',
  '.#cpcwwwvvvbbb#.',
  '.#ccwwwwwvvvbb#.',
  '#cccwwwwwwwvwbb#',
  '#ccwwwwwwwwwwwb#',
  '#cwwwwwwwwwwwww#',
  '#ww##wwwwww##ww#',
  '#ww##wwwwww##ww#',
  '#ppvvwwwwwwvvpp#',
  '#swwwwwrrwwwwws#',
  '.#swwwwwwwwwws#.',
  '..#sswwwwwwss#..',
  '...##########...',
]
const colors = {
  '.': '00000000', '#': '19132bff', c: 'e9904aff', p: 'ffaca5ff',
  w: 'fff2d6ff', s: 'd3aec4ff', v: '645277ff', b: '483557ff',
  r: '9b524aff',
}
const pixels = Buffer.from([...cat.join('')].map(key => colors[key]).join(''), 'hex')
const face = size => sharp(pixels, { raw: { width: 16, height: 16, channels: 4 } })
  .resize(size, size, { kernel: 'nearest' }).png().toBuffer()

async function build() {
  const sizes = [16, 32, 48, 64, 256]
  const images = await Promise.all(sizes.map(face))
  // ICO directory followed by a lossless PNG at each native scale.
  const index = Buffer.alloc(6 + 16 * sizes.length)
  index.writeUInt16LE(1, 2)
  index.writeUInt16LE(sizes.length, 4)
  let offset = index.length
  images.forEach((png, i) => {
    const entry = 6 + 16 * i
    index[entry] = index[entry + 1] = sizes[i] % 256
    index.writeUInt16LE(1, entry + 4)
    index.writeUInt16LE(32, entry + 6)
    index.writeUInt32LE(png.length, entry + 8)
    index.writeUInt32LE(offset, entry + 12)
    offset += png.length
  })
  fs.writeFileSync(path.join(__dirname, '../app/favicon.ico'), Buffer.concat([index, ...images]))

  // Give the touch icon an opaque star field and room for rounded corners.
  const stars = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180">
    <defs><radialGradient id="night"><stop stop-color="#755299"/><stop offset="1" stop-color="#221743"/></radialGradient></defs>
    <rect width="180" height="180" fill="url(#night)"/>
    <path fill="#ffda82" d="M87 12h6v9h9v6h-9v9h-6v-9h-9v-6h9zM21 136h5v6h6v5h-6v6h-5v-6h-6v-5h6z"/>
    <path fill="#d5bbff" d="M15 47h5v5h-5zM63 23h4v4h-4zM112 35h4v4h-4zM159 58h6v6h-6zM146 146h6v6h-6zM55 161h4v4h-4z"/>
  </svg>`)
  await sharp(stars).composite([{ input: await face(128), left: 26, top: 27 }])
    .png().toFile(path.join(__dirname, '../public/apple-touch-icon.png'))
}

build().catch(error => {
  console.error(error)
  process.exitCode = 1
})
