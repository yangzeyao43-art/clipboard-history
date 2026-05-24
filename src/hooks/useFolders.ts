import { useState, useEffect, useCallback } from 'react'
import type { Folder } from '../types'

export function useFolders() {
  const [folders, setFolders] = useState<Folder[]>([])
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    try {
      const data = await window.api.getFolders()
      setFolders(data)
    } catch (e) {
      console.error('Failed to fetch folders:', e)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { refresh() }, [refresh])

  const create = async (name: string, parentId?: number | null) => {
    await window.api.createFolder(name, parentId)
    refresh()
  }

  const rename = async (id: number, name: string) => {
    await window.api.renameFolder(id, name)
    refresh()
  }

  const remove = async (id: number) => {
    await window.api.deleteFolder(id)
    refresh()
  }

  return { folders, loading, refresh, create, rename, remove }
}
