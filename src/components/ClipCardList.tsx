import ClipCard from './ClipCard'
import type { Clip } from '../types'

interface ClipCardListProps {
  clips: Clip[]
  loading: boolean
  onPin: (id: number, pinned: boolean) => void
  onFav: (id: number, favorite: boolean) => void
  onDelete: (id: number) => void
  onMove: (id: number, folderId: number | null) => void
  onPaste: (id: number) => void
}

export default function ClipCardList({
  clips,
  loading,
  onPin,
  onFav,
  onDelete,
  onMove,
  onPaste
}: ClipCardListProps) {
  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <p className="text-xs text-gray-400">加载中...</p>
      </div>
    )
  }

  if (clips.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <p className="text-3xl mb-2">📋</p>
          <p className="text-xs text-gray-400">暂无记录</p>
          <p className="text-[10px] text-gray-300 mt-1">复制文字或截图即可自动记录</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto px-3 py-2 space-y-2">
      {clips.map(clip => (
        <ClipCard
          key={clip.id}
          clip={clip}
          onPin={onPin}
          onFav={onFav}
          onDelete={onDelete}
          onMove={onMove}
          onPaste={onPaste}
        />
      ))}
    </div>
  )
}
