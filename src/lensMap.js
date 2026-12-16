// The picture a glass lens is bent by (App.jsx's menu, About's photo lens):
// a gradient across or down the shape, read by an SVG displacement filter.
// Mid grey (128) moves nothing; brighter pulls the picture one way, darker
// the other. `stops` are [offset 0 to 1, value 0 to 255]; the default is the
// menu's, true in the middle half and bending in toward both rims.
const MENU_STOPS = [[0, 255], [0.08, 200], [0.25, 128], [0.75, 128], [0.92, 56], [1, 0]]

export const lensMap = (axis, channel, stops = MENU_STOPS) => {
  const marks = stops.map(([o, v]) => `<stop offset='${o}' stop-color='${channel(v)}'/>`).join('')
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100' preserveAspectRatio='none'><linearGradient id='g' ${axis}>${marks}</linearGradient><rect width='100' height='100' fill='url(#g)'/></svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}
