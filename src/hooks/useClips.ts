import { useState, useEffect, useCallback } from 'react'
import type { Clip } from '../types'

interface UseClipsParams {
  folderId?: number | null
  search?: string
  favorite?: boolean
}

export function useClips(params: UseClipsParams = {}) {
  const [clips, setClips] = useState<Clip[]>([])
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    try {
      const data = await window.api.getClips(params)
      setClips(data)
    } catch (e) {
      console.error('Failed to fetch clips:', e)
    } finally {
      setLoading(false)
    }
  }, [params.folderId, params.search, params.favorite])

  useEffect(() => {
    refresh()
  }, [refresh])

  // 监听新剪辑
  useEffect(() => {
    const unsub = window.api.onNewClip(() => {
      refresh()
    })
    return unsub
  }, [refresh])

  const pin = async (id: number, pinned: boolean) => {
    await window.api.pinClip(id, pinned)
    refresh()
  }

  const fav = async (id: number, favorite: boolean) => {
    await window.api.favoriteClip(id, favorite)
    refresh()
  }

  const remove = async (id: number) => {
    await window.api.deleteClip(id)
    refresh()
  }

  const move = async (id: number, folderId: number | null) => {
    await window.api.moveClip(id, folderId)
    refresh()
  }

  const paste = async (id: number) => {
    await window.api.pasteClip(id)
  }

  return { clips, loading, refresh, pin, fav, remove, move, paste }
}
