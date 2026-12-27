export function renderFrames(compose) {
  const surface = new OffscreenCanvas(1, 1)
  let width, height, draw
  self.onmessage = ({ data }) => {
    if (width !== data.width || height !== data.height) {
      width = data.width
      height = data.height
      draw = compose(surface, width, height)
    }
    draw(data.t, data.state)
    const frame = surface.transferToImageBitmap()
    self.postMessage(frame, [frame])
  }
}
