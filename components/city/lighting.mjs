import { clamp, cos, mix, round, smooth } from '../coast/pixels.mjs'

// Continuous local-time curves, including services that run through midnight.
export function cityClock(light) {
  const hour = light.minute / 60
  const around = (peak, width) =>
    Math.exp((cos((hour - peak) * Math.PI / 12) - 1) / (width * Math.PI / 12) ** 2)
  const rush = around(8.25, 1.35) + around(17.75, 1.65)
  const awake = smooth(4.5, 7, hour) * (1 - smooth(20.5, 24, hour))
  const busy = clamp(0.41 * awake + 0.59 * rush)
  const lamps = 1 - smooth(0, 0.55, light.daylight)
  return {
    busy, lamps, minute: light.minute,
    offices: lamps * (0.08 + 0.67 * awake + 0.18 * around(18, 2)),
    homes: lamps * (0.055 + 0.4 * around(6.8, 1.5) + 0.77 * around(20.3, 2.35)),
    trains: mix(17, 7, busy),
    flights: mix(23, 12, busy),
    // The two banks of glass catch the sun from opposite directions.
    east: 1 - smooth(42, 58, light.sunX),
  }
}

function blend(a, b, f) {
  const channel = (s) => round(mix((a >> s) & 255, (b >> s) & 255, f))
  return channel(16) << 16 | channel(8) << 8 | channel(0)
}
const hex = n => '#' + n.toString(16).padStart(6, '0')

// Night, golden hour, noon. Keep the cool shadows even in direct sunlight.
export function inks(light) {
  const clock = cityClock(light)
  const { daylight, glow, warmth, nightDepth, night, east } = light
  // Pink afterglow in the west turns violet in the hours before sunrise.
  const afterglow = blend(0x453ea4, 0x984868, light.nightX / 100)
  const ink = (midnight, sunset, noon) => {
    const dark = blend(midnight, afterglow, night * (1 - nightDepth) * 0.23)
    const warm = blend(sunset, 0xffccbc, east ? 0.09 : 0)
    return hex(blend(blend(dark, warm, glow), noon, daylight * (1 - warmth * 0.57)))
  }
  const glass = [
    ink(0x100f31, 0x272355, 0x10365b), ink(0x151942, 0x414276, 0x17577c),
    ink(0x1a285b, 0x645a8d, 0x237ba2), ink(0x22427b, 0x9273a2, 0x38a2bf),
    ink(0x32669b, 0xd395ac, 0x65c9d5), ink(0x4e99be, 0xf5bbac, 0xa3ebea),
    ink(0x9eeaff, 0xffde9b, 0xe4ffff)
  ]
  const stone = [
    ink(0x131932, 0x352a53, 0x344963), ink(0x263053, 0x765674, 0x617d96),
    ink(0x415980, 0xb97981, 0x9bb5c1), ink(0x7390aa, 0xf1aa7b, 0xd3d9ce),
    ink(0xb0cff3, 0xffdd9a, 0xfff5d9), ink(0xe2f6ff, 0xfff3bf, 0xfffff4)
  ]
  const leaf = [
    ink(0x060d24, 0x142443, 0x053749), ink(0x0a2036, 0x22404e, 0x066458),
    ink(0x103a4e, 0x436158, 0x159059), ink(0x145961, 0x8b954e, 0x57bd4c),
    ink(0x38817a, 0xd3b74e, 0x9ae34d), ink(0x67c3a2, 0xffdc7c, 0xe3f784)
  ]
  return {
    ...clock, ink, glass, stone, leaf,
    edge: ink(0x08132a, 0x191d43, 0x123758),
    gold: ink(0xffba50, 0xffb548, 0xffac29),
    white: ink(0xbbe7ff, 0xffdda5, 0xfffff4),
    teal: ink(0x35f7c4, 0x52eacf, 0x0bdeae),
    far: ink(0x252c65, 0x996490, 0x84c3df),
    haze: ink(0x464488, 0xd47e92, 0xb8e5ef),
    river: [
      ink(0x263268, 0xdc8893, 0x81dfdf), ink(0x141b47, 0x53538a, 0x17a2bf),
      ink(0x080e2a, 0x202858, 0x125886)
    ]
  }
}
