// Precomputes the land dots of the globe in the "how far the data travels" section.
// Run with `npm run build:map`; writes public/globe-dots.json.
//
// Dots are spread evenly over the sphere (a Fibonacci lattice), not over a flat map, so they keep
// the same spacing at the equator and near the poles once the globe turns. A fine equirectangular
// dotted map is only used as the land mask.
import fs from 'node:fs'
import DottedMap from 'dotted-map'

const REGION = { lat: { min: -58, max: 84 }, lng: { min: -180, max: 180 } }
const SPHERE_POINTS = 22000

const mask = new DottedMap({ height: 420, grid: 'vertical', projection: { name: 'equirectangular' }, region: REGION })
const latRange = REGION.lat.max - REGION.lat.min
const lngRange = REGION.lng.max - REGION.lng.min
const land = new Set(Object.values(mask.points ?? {}).map((p) => `${p.x};${p.y}`))
// the class keeps its points internally; fall back to getPoints() for other versions
if (!land.size) for (const p of mask.getPoints()) land.add(`${p.x};${p.y}`)

const isLand = (lat, lng) => {
  if (lat < REGION.lat.min || lat > REGION.lat.max) return false
  const x = Math.round(((lng - REGION.lng.min) / lngRange) * mask.width)
  const y = Math.round(((REGION.lat.max - lat) / latRange) * mask.height)
  return land.has(`${x};${y}`)
}

const GOLDEN = Math.PI * (3 - Math.sqrt(5))
const out = []
for (let i = 0; i < SPHERE_POINTS; i++) {
  const z = 1 - (2 * (i + 0.5)) / SPHERE_POINTS
  const lat = (Math.asin(z) * 180) / Math.PI
  let lng = ((i * GOLDEN * 180) / Math.PI) % 360
  if (lng > 180) lng -= 360
  if (isLand(lat, lng)) out.push(Math.round(lat * 10) / 10, Math.round(lng * 10) / 10)
}

// flat [lat, lng, lat, lng, ...]: fetched after load, so it never blocks the first paint
fs.writeFileSync(new URL('../public/globe-dots.json', import.meta.url), JSON.stringify(out))
console.log(`mask ${mask.width}x${mask.height}, land cells ${land.size}, globe dots ${out.length / 2}`)
