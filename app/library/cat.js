// Silas, recorded by Dan Crosby. Source and license in /shelf/silas.txt.
// Fetch only after the books appear. Decode once on the first interaction.
let recording
let decoded

export function prepareMeow() {
  return recording ??= fetch('/shelf/silas.mp3', { priority: 'low' })
    .then(response => {
      if (!response.ok) throw Error('Cat recording unavailable')
      return response.arrayBuffer()
    })
    .catch(() => {
      recording = undefined
      return null
    })
}

export async function meow(ctx, canPlay) {
  decoded ??= prepareMeow()
    .then(bytes => bytes ? ctx.decodeAudioData(bytes.slice(0)) : null)
    .catch(() => null)
  const clip = await decoded
  if (!clip) {
    decoded = undefined
    return
  }
  if (!canPlay() || ctx.state !== 'running') return

  const cat = ctx.createBufferSource()
  cat.buffer = clip
  const bassCut = ctx.createBiquadFilter()
  bassCut.type = 'highpass'
  bassCut.frequency.value = 210
  bassCut.Q.value = .707
  const volume = ctx.createGain()
  const t = ctx.currentTime
  // Leave the vocal at its recorded pitch. Skip the initial handling noise
  // and fade the room sound at the tail of the call.
  volume.gain.setValueAtTime(0,t)
  volume.gain.linearRampToValueAtTime(.78,t+.038)
  volume.gain.setValueAtTime(.78,t+.455)
  volume.gain.linearRampToValueAtTime(0,t+.61)
  cat.connect(bassCut).connect(volume).connect(ctx.destination)
  cat.onended = () => volume.disconnect()
  cat.start(t,.088,.615)
}
