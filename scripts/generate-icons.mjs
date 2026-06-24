/**
 * Generate simple PWA PNG icons (purple gradient square).
 * Uses only Node.js built-in modules — no dependencies needed.
 *
 * Usage: node scripts/generate-icons.mjs
 */

import { createWriteStream } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { deflateSync } from 'node:zlib'

const __dirname = dirname(fileURLToPath(import.meta.url))

// Simple CRC32 for PNG chunks
function crc32(buf) {
  let c
  const table = []
  for (let n = 0; n < 256; n++) {
    c = n
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    }
    table[n] = c
  }
  c = 0xffffffff
  for (let i = 0; i < buf.length; i++) {
    c = table[(c ^ buf[i]) & 0xff] ^ (c >>> 8)
  }
  return (c ^ 0xffffffff) >>> 0
}

function createChunk(type, data) {
  const typeBytes = Buffer.from(type, 'ascii')
  const length = Buffer.alloc(4)
  length.writeUInt32BE(data.length)
  const crcInput = Buffer.concat([typeBytes, data])
  const crcVal = Buffer.alloc(4)
  crcVal.writeUInt32BE(crc32(crcInput))
  return Buffer.concat([length, typeBytes, data, crcVal])
}

function generatePNG(size, bgColor, innerColor) {
  // Parse hex colors
  const parseHex = (hex) => [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ]

  const [br, bg, bb] = parseHex(bgColor)
  const [ir, ig, ib] = parseHex(innerColor)

  // IHDR
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0)  // width
  ihdr.writeUInt32BE(size, 4)  // height
  ihdr[8] = 8  // bit depth
  ihdr[9] = 2  // color type: RGB
  ihdr[10] = 0 // compression
  ihdr[11] = 0 // filter
  ihdr[12] = 0 // interlace

  // Generate raw pixel data (RGBA -> filter byte + RGB for each row)
  const margin = Math.floor(size * 0.15)
  const innerStart = margin
  const innerEnd = size - margin

  const rawData = []
  for (let y = 0; y < size; y++) {
    rawData.push(0) // filter: none
    for (let x = 0; x < size; x++) {
      if (x >= innerStart && x < innerEnd && y >= innerStart && y < innerEnd) {
        rawData.push(ir, ig, ib)
      } else {
        rawData.push(br, bg, bb)
      }
    }
  }

  const rawBuffer = Buffer.from(rawData)
  const compressed = deflateSync(rawBuffer)

  // Build PNG
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  const ihdrChunk = createChunk('IHDR', ihdr)
  const idatChunk = createChunk('IDAT', compressed)
  const iendChunk = createChunk('IEND', Buffer.alloc(0))

  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk])
}

// Generate icons
const iconsDir = join(__dirname, '..', 'web', 'public', 'icons')

const variants = [
  { size: 192, bg: '#7C3AED', inner: '#A78BFA' },
  { size: 512, bg: '#7C3AED', inner: '#A78BFA' },
]

for (const { size, bg, inner } of variants) {
  const png = generatePNG(size, bg, inner)
  const filename = `icon-${size}.png`
  const filepath = join(iconsDir, filename)
  const stream = createWriteStream(filepath)
  stream.write(png)
  stream.end()
  console.log(`✓ Generated ${filename} (${png.length} bytes)`)
}

console.log('Done! Icons saved to web/public/icons/')
