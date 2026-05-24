import { Tray, Menu, nativeImage, BrowserWindow } from 'electron'
import { join } from 'path'
import * as fs from 'fs'

let tray: Tray | null = null

function getTrayIcon() {
  // 创建 16x16 的蓝色剪贴板托盘图标
  const size = 16
  const canvas = Buffer.alloc(size * size * 4)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4
      // 圆角矩形形状
      const pad = 2
      const inBounds = x >= pad && x < size - pad && y >= pad && y < size - pad
      // 顶部圆弧角
      const cornerR = 3
      const inCorner = (x: number, y: number, cx: number, cy: number) => {
        return Math.sqrt((x - cx) ** 2 + (y - cy) ** 2) <= cornerR
      }
      const topLeft = x < pad + cornerR && y < pad + cornerR && !inCorner(x, y, pad + cornerR - 1, pad + cornerR - 1)
      const topRight = x >= size - pad - cornerR && y < pad + cornerR && !inCorner(x, y, size - pad - cornerR, pad + cornerR - 1)
      const bottomLeft = x < pad + cornerR && y >= size - pad - cornerR && !inCorner(x, y, pad + cornerR - 1, size - pad - cornerR)
      const bottomRight = x >= size - pad - cornerR && y >= size - pad - cornerR && !inCorner(x, y, size - pad - cornerR, size - pad - cornerR)

      if (inBounds && !topLeft && !topRight && !bottomLeft && !bottomRight) {
        // 蓝色
        canvas[i] = 59       // R
        canvas[i + 1] = 130  // G
        canvas[i + 2] = 246  // B
        canvas[i + 3] = 255  // A
      }
    }
  }
  return nativeImage.createFromBuffer(canvas, { width: size, height: size })
}

export function createTray(mainWindow: BrowserWindow) {
  const icon = getTrayIcon()
  tray = new Tray(icon)
  tray.setToolTip('剪贴板历史')

  const contextMenu = Menu.buildFromTemplate([
    {
      label: '显示面板',
      click: () => {
        mainWindow.show()
        mainWindow.focus()
      }
    },
    { type: 'separator' },
    {
      label: '退出',
      click: () => {
        mainWindow.destroy()
        process.exit(0)
      }
    }
  ])

  tray.setContextMenu(contextMenu)

  tray.on('click', () => {
    if (mainWindow.isVisible()) {
      mainWindow.hide()
    } else {
      mainWindow.show()
      mainWindow.focus()
    }
  })
}

export function destroyTray() {
  tray?.destroy()
  tray = null
}
