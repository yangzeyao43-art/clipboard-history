import { clipboard, nativeImage } from 'electron'
import { addClip, getImagesDir } from './database'
import { join } from 'path'
import * as fs from 'fs'
import * as crypto from 'crypto'

let lastText = ''
let lastImageHash = ''
let timer: ReturnType<typeof setInterval> | null = null
let onNewClip: ((clip: any) => void) | null = null

function hashBuffer(buf: Buffer): string {
  return crypto.createHash('md5').update(buf).digest('hex')
}

function saveImage(img: typeof nativeImage): string | null {
  const png = img.toPNG()
  if (png.length === 0) return null
  const name = `${Date.now()}.png`
  const filePath = join(getImagesDir(), name)
  fs.writeFileSync(filePath, png)
  return filePath
}

function checkClipboard() {
  // 检查图片
  const img = clipboard.readImage()
  if (!img.isEmpty()) {
    const png = img.toPNG()
    const hash = hashBuffer(Buffer.from(png))
    if (hash !== lastImageHash) {
      lastImageHash = hash
      const imagePath = saveImage(img)
      const clip = addClip({ type: 'image', content: null, image_path: imagePath })
      onNewClip?.(clip)
    }
    return
  }

  // 检查文字
  const text = clipboard.readText()
  if (text && text !== lastText) {
    lastText = text
    const clip = addClip({ type: 'text', content: text })
    onNewClip?.(clip)
  }
}

export function startClipboardMonitor(callback: (clip: any) => void) {
  onNewClip = callback
  // 初始化当前剪贴板状态
  lastText = clipboard.readText()
  const img = clipboard.readImage()
  if (!img.isEmpty()) {
    lastImageHash = hashBuffer(Buffer.from(img.toPNG()))
  }
  timer = setInterval(checkClipboard, 500)
}

export function stopClipboardMonitor() {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
}
