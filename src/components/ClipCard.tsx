import { useState } from 'react'
import type { Clip } from '../types'

interface ClipCardProps {
  clip: Clip
  onPin: (id: number, pinned: boolean) => void
  onFav: (id: number, favorite: boolean) => void
  onDelete: (id: number) => void
  onMove: (id: number, folderId: number | null) => void
  onPaste: (id: number) => void
}

function formatTime(ts: number): string {
  const d = new Date(ts)
  const now = new Date()
  const diff = now.getTime() - d.getTime()
  if (diff < 60000) return '刚刚'
  if (diff < 3600000) return `${Math.floor(diff / 60000)} 分钟前`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)} 小时前`
  const m = (d.getMonth() + 1).toString().padStart(2, '0')
  const day = d.getDate().toString().padStart(2, '0')
  return `${m}-${day} ${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`
}

export default function ClipCard({ clip, onPin, onFav, onDelete, onMove, onPaste }: ClipCardProps) {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div
      className="relative group bg-white/50 rounded-lg p-2.5 pr-16 cursor-pointer
                 hover:bg-white/70 transition-colors border border-white/40"
      onClick={() => onPaste(clip.id)}
    >
      {/* 内容 */}
      {clip.type === 'text' ? (
        <p className="text-xs text-gray-700 line-clamp-2 break-all">{clip.content}</p>
      ) : (
        <img
          src={`file://${clip.image_path}`}
          alt=""
          className="max-h-20 rounded object-cover"
        />
      )}

      {/* 时间 */}
      <span className="text-[10px] text-gray-400 mt-1 block">{formatTime(clip.created_at)}</span>

      {/* 操作按钮（悬停显示） */}
      <div className="absolute right-1 top-1 flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          className={`w-5 h-5 flex items-center justify-center rounded text-xs cursor-pointer
            ${clip.is_pinned ? 'text-blue-500 bg-blue-50' : 'text-gray-400 hover:text-blue-500 hover:bg-blue-50'}`}
          onClick={e => { e.stopPropagation(); onPin(clip.id, !clip.is_pinned) }}
          title={clip.is_pinned ? '取消置顶' : '置顶'}
        >
          📌
        </button>
        <button
          className={`w-5 h-5 flex items-center justify-center rounded text-xs cursor-pointer
            ${clip.is_favorite ? 'text-amber-500 bg-amber-50' : 'text-gray-400 hover:text-amber-500 hover:bg-amber-50'}`}
          onClick={e => { e.stopPropagation(); onFav(clip.id, !clip.is_favorite) }}
          title={clip.is_favorite ? '取消收藏' : '收藏'}
        >
          ⭐
        </button>
        <button
          className="w-5 h-5 flex items-center justify-center rounded text-xs text-gray-400
                     hover:text-red-500 hover:bg-red-50 cursor-pointer"
          onClick={e => { e.stopPropagation(); setMenuOpen(!menuOpen) }}
          title="更多"
        >
          ···
        </button>
      </div>

      {/* 徽章 */}
      {clip.is_pinned ? (
        <span className="absolute left-1 top-1 text-[10px] text-blue-500">📌</span>
      ) : null}

      {/* 更多菜单 */}
      {menuOpen && (
        <div
          className="absolute right-2 top-8 z-50 bg-white/95 backdrop-blur-sm rounded-lg
                     shadow-lg border border-gray-200 py-1 min-w-24"
          onClick={e => e.stopPropagation()}
        >
          <button
            className="block w-full text-left px-3 py-1.5 text-xs hover:bg-blue-50 cursor-pointer"
            onClick={() => { onMove(clip.id, null); setMenuOpen(false) }}
          >
            移到未分类
          </button>
          <button
            className="block w-full text-left px-3 py-1.5 text-xs hover:bg-red-50 text-red-500 cursor-pointer"
            onClick={() => { onDelete(clip.id); setMenuOpen(false) }}
          >
            删除
          </button>
        </div>
      )}
    </div>
  )
}
