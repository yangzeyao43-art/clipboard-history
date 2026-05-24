import { app, BrowserWindow, ipcMain, clipboard, nativeImage } from 'electron'
import { join } from 'path'
import * as fs from 'fs'
import {
  initDatabase,
  getClips,
  getClipById,
  addClip,
  deleteClip,
  updateClip,
  pinClip,
  favoriteClip,
  moveClip,
  getFolders,
  createFolder,
  renameFolder,
  deleteFolder,
  getSetting,
  setSetting,
  getAllSettings,
  cleanExpired
} from './database'
import { startClipboardMonitor } from './clipboard-monitor'
import { createTray } from './tray-manager'
import { enableAutoLaunch } from './auto-launch'

let mainWindow: BrowserWindow | null = null

function getIconPath(): string {
  // dev: resources/icon.png
  const devPath = join(__dirname, '../../resources/icon.png')
  if (fs.existsSync(devPath)) return devPath
  // production: inside app.asar, icon.png is copied to resources
  return join(process.resourcesPath, 'icon.png')
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 680,
    height: 480,
    minWidth: 480,
    minHeight: 340,
    show: true,
    frame: false,
    transparent: true,
    resizable: true,
    skipTaskbar: false,
    icon: getIconPath(),
    webPreferences: {
      preload: join(__dirname, '../preload/preload.js'),
      sandbox: false
    }
  })

  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL']!)
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

function registerIpcHandlers() {
  // Clips
  ipcMain.handle('get-clips', (_e, params) => getClips(params))
  ipcMain.handle('add-clip', (_e, clip) => addClip(clip))
  ipcMain.handle('delete-clip', (_e, id) => deleteClip(id))
  ipcMain.handle('update-clip', (_e, id, data) => updateClip(id, data))
  ipcMain.handle('pin-clip', (_e, id, pinned) => pinClip(id, pinned))
  ipcMain.handle('favorite-clip', (_e, id, favorite) => favoriteClip(id, favorite))
  ipcMain.handle('move-clip', (_e, id, folderId) => moveClip(id, folderId))

  ipcMain.handle('paste-clip', (_e, id) => {
    const clip = getClipById(id)
    if (!clip) return
    if (clip.type === 'text') {
      clipboard.writeText(clip.content || '')
    } else if (clip.type === 'image' && clip.image_path) {
      const img = nativeImage.createFromPath(clip.image_path)
      clipboard.writeImage(img)
    }
    mainWindow?.hide()
  })

  // Folders
  ipcMain.handle('get-folders', () => getFolders())
  ipcMain.handle('create-folder', (_e, name, parentId) => createFolder(name, parentId))
  ipcMain.handle('rename-folder', (_e, id, name) => renameFolder(id, name))
  ipcMain.handle('delete-folder', (_e, id) => deleteFolder(id))

  // Settings
  ipcMain.handle('get-setting', (_e, key) => getSetting(key))
  ipcMain.handle('set-setting', (_e, key, value) => setSetting(key, value))
  ipcMain.handle('get-all-settings', () => getAllSettings())
  ipcMain.handle('clean-expired', () => cleanExpired())

  // Window
  ipcMain.on('show-panel', () => { mainWindow?.show(); mainWindow?.focus() })
  ipcMain.on('hide-panel', () => mainWindow?.hide())
  ipcMain.on('window-minimize', () => mainWindow?.minimize())
  ipcMain.on('window-maximize', () => {
    mainWindow?.isMaximized() ? mainWindow.unmaximize() : mainWindow?.maximize()
  })
  ipcMain.on('window-close', () => mainWindow?.hide())
}

const gotTheLock = app.requestSingleInstanceLock()

if (!gotTheLock) {
  app.quit()
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      mainWindow.isVisible() ? mainWindow.hide() : (mainWindow.show(), mainWindow.focus())
    }
  })

  app.whenReady().then(async () => {
    await initDatabase()
    cleanExpired()
    registerIpcHandlers()
    createWindow()

    // 系统托盘
    createTray(mainWindow!)

    // 剪贴板监听
    startClipboardMonitor((clip) => {
      mainWindow?.webContents.send('new-clip', clip)
    })

    // 开机自启
    enableAutoLaunch()
  })

  app.on('window-all-closed', () => {
    // 不退出，只是隐藏
  })

  app.on('will-quit', () => {
    // 清理由各模块自行处理
  })
}
