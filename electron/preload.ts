import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('api', {
  // Clips
  getClips: (params?: { folderId?: number | null; search?: string; favorite?: boolean }) =>
    ipcRenderer.invoke('get-clips', params),
  addClip: (clip: any) => ipcRenderer.invoke('add-clip', clip),
  deleteClip: (id: number) => ipcRenderer.invoke('delete-clip', id),
  updateClip: (id: number, data: any) => ipcRenderer.invoke('update-clip', id, data),
  pinClip: (id: number, pinned: boolean) => ipcRenderer.invoke('pin-clip', id, pinned),
  favoriteClip: (id: number, favorite: boolean) => ipcRenderer.invoke('favorite-clip', id, favorite),
  moveClip: (id: number, folderId: number | null) => ipcRenderer.invoke('move-clip', id, folderId),
  pasteClip: (id: number) => ipcRenderer.invoke('paste-clip', id),

  // Folders
  getFolders: () => ipcRenderer.invoke('get-folders'),
  createFolder: (name: string, parentId?: number | null) => ipcRenderer.invoke('create-folder', name, parentId),
  renameFolder: (id: number, name: string) => ipcRenderer.invoke('rename-folder', id, name),
  deleteFolder: (id: number) => ipcRenderer.invoke('delete-folder', id),

  // Settings
  getSetting: (key: string) => ipcRenderer.invoke('get-setting', key),
  setSetting: (key: string, value: string) => ipcRenderer.invoke('set-setting', key, value),
  getAllSettings: () => ipcRenderer.invoke('get-all-settings'),
  cleanExpired: () => ipcRenderer.invoke('clean-expired'),

  // Events
  onNewClip: (callback: (clip: any) => void) => {
    const handler = (_event: any, clip: any) => callback(clip)
    ipcRenderer.on('new-clip', handler)
    return () => ipcRenderer.removeListener('new-clip', handler)
  },

  // Window controls
  showPanel: () => ipcRenderer.send('show-panel'),
  hidePanel: () => ipcRenderer.send('hide-panel'),
  minimizeWindow: () => ipcRenderer.send('window-minimize'),
  maximizeWindow: () => ipcRenderer.send('window-maximize'),
  closeWindow: () => ipcRenderer.send('window-close')
})
