/// <reference types="vite/client" />

interface Window {
  api: {
    getClips: (params?: { folderId?: number | null; search?: string; favorite?: boolean }) => Promise<Clip[]>
    addClip: (clip: Omit<Clip, 'id' | 'created_at'>) => Promise<Clip>
    deleteClip: (id: number) => Promise<void>
    updateClip: (id: number, data: Partial<Clip>) => Promise<void>
    pinClip: (id: number, pinned: boolean) => Promise<void>
    favoriteClip: (id: number, favorite: boolean) => Promise<void>
    moveClip: (id: number, folderId: number | null) => Promise<void>
    pasteClip: (id: number) => Promise<void>

    getFolders: () => Promise<Folder[]>
    createFolder: (name: string, parentId?: number | null) => Promise<Folder>
    renameFolder: (id: number, name: string) => Promise<void>
    deleteFolder: (id: number) => Promise<void>

    getSetting: (key: string) => Promise<string | null>
    setSetting: (key: string, value: string) => Promise<void>
    getAllSettings: () => Promise<Record<string, string>>

    cleanExpired: () => Promise<number>

    onNewClip: (callback: (clip: Clip) => void) => () => void
    showPanel: () => void
    hidePanel: () => void
    minimizeWindow: () => void
    maximizeWindow: () => void
    closeWindow: () => void
  }
}
