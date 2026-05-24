// 生成 256x256 剪贴板应用图标 (PNG)
const zlib = require('zlib')
const fs = require('fs')
const path = require('path')

const SIZE = 256

// RGBA pixel buffer
const pixels = Buffer.alloc(SIZE * SIZE * 4)

function setPixel(x, y, r, g, b, a) {
  if (x < 0 || x >= SIZE || y < 0 || y >= SIZE) return
  const i = (y * SIZE + x) * 4
  pixels[i] = r
  pixels[i + 1] = g
  pixels[i + 2] = b
  pixels[i + 3] = a
}

function blendAlpha(x, y, r, g, b, a) {
  if (x < 0 || x >= SIZE || y < 0 || y >= SIZE) return
  const i = (y * SIZE + x) * 4
  const srcA = a / 255
  const dstA = pixels[i + 3] / 255
  const outA = srcA + dstA * (1 - srcA)
  if (outA === 0) return
  pixels[i] = Math.round((r * srcA + pixels[i] * dstA * (1 - srcA)) / outA)
  pixels[i + 1] = Math.round((g * srcA + pixels[i + 1] * dstA * (1 - srcA)) / outA)
  pixels[i + 2] = Math.round((b * srcA + pixels[i + 2] * dstA * (1 - srcA)) / outA)
  pixels[i + 3] = Math.round(outA * 255)
}

// 抗锯齿圆形检测：返回 0.0~1.0 的覆盖值
function circleCoverage(x, y, cx, cy, r) {
  const dist = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2)
  if (dist <= r - 0.5) return 1
  if (dist >= r + 0.5) return 0
  return r + 0.5 - dist
}

// 绘制圆角矩形 (抗锯齿)
function fillRoundedRect(ox, oy, w, h, radius, r, g, b) {
  for (let y = oy; y < oy + h; y++) {
    for (let x = ox; x < ox + w; x++) {
      let alpha = 1

      // 检查四个角
      if (x < ox + radius && y < oy + radius) {
        alpha = circleCoverage(x, y, ox + radius, oy + radius, radius)
      } else if (x >= ox + w - radius && y < oy + radius) {
        alpha = circleCoverage(x, y, ox + w - radius, oy + radius, radius)
      } else if (x < ox + radius && y >= oy + h - radius) {
        alpha = circleCoverage(x, y, ox + radius, oy + h - radius, radius)
      } else if (x >= ox + w - radius && y >= oy + h - radius) {
        alpha = circleCoverage(x, y, ox + w - radius, oy + h - radius, radius)
      } else if (x < ox || x >= ox + w || y < oy || y >= oy + h) {
        alpha = 0
      }

      if (alpha > 0) {
        blendAlpha(x, y, r, g, b, Math.round(alpha * 255))
      }
    }
  }
}

// --- 绘制剪贴板图标 ---

// 阴影
fillRoundedRect(44, 76, 180, 156, 20, 0, 0, 0)
// 剪贴板主体
fillRoundedRect(40, 72, 180, 156, 20, 59, 130, 246)

// 顶部夹子
fillRoundedRect(108, 44, 40, 44, 8, 30, 80, 180)
fillRoundedRect(100, 68, 56, 20, 6, 30, 80, 180)

// 内部白纸
fillRoundedRect(60, 100, 140, 108, 12, 255, 255, 255)

// 纸张上的文字线条
const lineColor = [180, 200, 230]
const lineY = [128, 148, 168]
for (const ly of lineY) {
  for (let y = ly - 3; y < ly + 3; y++) {
    for (let x = 80; x < 180; x++) {
      const dist = Math.abs(y - ly)
      const alpha = dist < 1.5 ? 1 : Math.max(0, 1 - (dist - 1.5) / 1.5)
      blendAlpha(x, y, ...lineColor, Math.round(alpha * 180))
    }
  }
}

// --- 写入 PNG ---

// PNG 签名
const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])

// 创建过滤后的像素数据 (每行一个 filter byte = 0)
const rawData = Buffer.alloc(SIZE + SIZE * SIZE * 4)
for (let y = 0; y < SIZE; y++) {
  rawData[y * (SIZE * 4 + 1)] = 0 // no filter
  pixels.copy(rawData, y * (SIZE * 4 + 1) + 1, y * SIZE * 4, (y + 1) * SIZE * 4)
}

const compressed = zlib.deflateSync(rawData, { level: 9 })

// 辅助函数：创建 PNG chunk
function chunk(type, data) {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length, 0)
  const typeB = Buffer.from(type, 'ascii')
  const crcData = Buffer.concat([typeB, data])
  const crc = crc32(crcData)
  const crcBuf = Buffer.alloc(4)
  crcBuf.writeUInt32BE(crc, 0)
  return Buffer.concat([len, typeB, data, crcBuf])
}

// CRC32
function crc32(buf) {
  let crc = 0xffffffff
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i]
    for (let j = 0; j < 8; j++) {
      if (crc & 1) {
        crc = (crc >>> 1) ^ 0xedb88320
      } else {
        crc = crc >>> 1
      }
    }
  }
  return (crc ^ 0xffffffff) >>> 0
}

// IHDR
const ihdr = Buffer.alloc(13)
ihdr.writeUInt32BE(SIZE, 0)  // width
ihdr.writeUInt32BE(SIZE, 4)  // height
ihdr[8] = 8   // bit depth
ihdr[9] = 6   // color type (RGBA)
ihdr[10] = 0  // compression
ihdr[11] = 0  // filter
ihdr[12] = 0  // interlace

const png = Buffer.concat([
  signature,
  chunk('IHDR', ihdr),
  chunk('IDAT', compressed),
  chunk('IEND', Buffer.alloc(0))
])

const outPath = path.join(__dirname, '..', 'resources', 'icon.png')
fs.writeFileSync(outPath, png)
console.log('Icon generated:', outPath, `(${png.length} bytes)`)
