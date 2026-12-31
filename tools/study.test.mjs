import test from 'node:test'
import assert from 'node:assert/strict'
import { cycle, layout } from '../components/study/scene.mjs'
import { limb } from '../components/study/sun.mjs'

const sizes = [[320, 568], [390, 844], [844, 390], [820, 1180], [960, 960], [1366, 768], [3440, 1440], [3840, 2160]]

test('the study keeps the desk above the catalog and leaves room for the writing hand', () => {
  for (const [width, height] of sizes) {
    const { w, h, desk, tall, board, seat } = layout(width, height)
    assert.ok(w <= 780 && h <= 484)
    assert.ok(Math.abs(w / h / (width / height) - 1) < 0.005)
    assert.ok(desk + 13 < 0.75 * h)
    assert.ok(seat + 90 < w)
    if (tall) assert.ok(desk - 215 > 0 && seat < board)
    else assert.ok(seat > board)
  }
})

test('arcade footpoints remain on the visible solar limb when the window changes shape', () => {
  for (const [width, height] of sizes) {
    const { w, desk, board, tall } = layout(width, height)
    const span = tall ? w : w - board + 1
    const sun = limb(span, desk - 24)
    for (let i = 39; i < 100; i++) {
      const x = span * i / 100, y = sun.at(i / 100)
      assert.ok(y > 0 && y < desk - 24)
      assert.ok(Math.abs(Math.hypot(x - sun.x, y - sun.y) - sun.r) < 1e-7)
    }
  }
})

test('the pen pauses for each flare and the full animation returns to its opening frame', () => {
  assert.deepEqual(cycle(0), cycle(24))
  assert.equal(cycle(0).lift, 0)
  assert.ok(cycle(5).pulse < cycle(17).pulse)
  for (let i = 0; i < 360; i++) {
    const { lift, pulse } = cycle(i / 15)
    assert.ok(lift >= 0 && lift <= 1)
    assert.ok(pulse >= 0 && pulse <= 1)
    if (pulse > 0.55) assert.ok(lift > 0)
  }
})
