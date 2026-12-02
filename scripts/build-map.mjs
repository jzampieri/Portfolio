// Precomputes the dotted world map used by the "where the code runs" section.
// Run with `node scripts/build-map.mjs`; writes src/content/world-map.json.
// Done once at build time so the site ships ~a few KB of coordinates instead of world geometry.
import fs from 'node:fs'
import DottedMap from 'dotted-map'

const PLACES = {
  saoPaulo: { lat: -23.55, lng: -46.63 },
  santiago: { lat: -33.45, lng: -70.67 },
  santoDomingo: { lat: 18.49, lng: -69.93 },
  beijing: { lat: 39.9, lng: 116.4 },
}

const map = new DottedMap({ height: 74, grid: 'diagonal', projection: { name: 'robinson' } })

for (const [id, place] of Object.entries(PLACES)) {
  map.addPin({ ...place, data: { id } })
}

const svg = map.getSVG({ radius: 0.3, color: '#000', shape: 'circle' })
const [, , width, height] = svg.match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number)

const round = (n) => Math.round(n * 100) / 100
const points = []
const pins = {}
for (const p of map.getPoints()) {
  if (p.data?.id) pins[p.data.id] = { x: round(p.x), y: round(p.y) }
  else points.push([round(p.x), round(p.y)])
}

fs.writeFileSync(
  new URL('../src/content/world-map.json', import.meta.url),
  JSON.stringify({ width: round(width), height: round(height), points, pins }),
)
console.log(`width ${width} height ${height} points ${points.length} pins ${Object.keys(pins).join(', ')}`)
