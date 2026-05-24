import { useState } from 'react'
import type { Folder } from '../types'

interface FolderTreeProps {
  folders: Folder[]
  parentId?: number | null
  depth?: number
  activeFolder: number | null
  onSelect: (id: number | null) => void
  onCreate: (name: string, parentId?: number | null) => void
  onRename: (id: number, name: string) => void
  onDelete: (id: number) => void
}

export default function FolderTree({
  folders,
  parentId = null,
  depth = 0,
  activeFolder,
  onSelect,
  onCreate,
  onRename,
  onDelete
}: FolderTreeProps) {
  const [expanded, setExpanded] = useState<Set<number>>(new Set())
  const [contextId, setContextId] = useState<number | null>(null)
  const [contextPos, setContextPos] = useState({ x: 0, y: 0 })

  const items = folders.filter(f => f.parent_id === parentId)

  const toggle = (id: number) => {
    setExpanded(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  const handleContextMenu = (e: React.MouseEvent, id: number) => {
    e.preventDefault()
    setContextId(id)
    setContextPos({ x: e.clientX, y: e.clientY })
  }

  return (
    <div>
      {items.map(f => {
        const hasChildren = folders.some(c => c.parent_id === f.id)
        const isExpanded = expanded.has(f.id)
        const isActive = activeFolder === f.id

        return (
          <div key={f.id}>
            <div
              className={`flex items-center gap-1 px-3 py-1 cursor-pointer text-xs rounded-r-md transition-colors ${
                isActive
                  ? 'bg-sidebar-active text-sidebar-active-text font-medium'
                  : 'text-gray-600 hover:bg-sidebar-hover'
              }`}
              style={{ paddingLeft: `${12 + depth * 12}px` }}
              onClick={() => onSelect(f.id)}
              onContextMenu={e => handleContextMenu(e, f.id)}
            >
              <span className="text-[10px] w-3 shrink-0 text-gray-400">
                {hasChildren ? (isExpanded ? '▾' : '▸') : '·'}
              </span>
              <span className="truncate">{f.name}</span>
            </div>
            {hasChildren && isExpanded && (
              <FolderTree
                folders={folders}
                parentId={f.id}
                depth={depth + 1}
                activeFolder={activeFolder}
                onSelect={onSelect}
                onCreate={onCreate}
                onRename={onRename}
                onDelete={onDelete}
              />
            )}
          </div>
        )
      })}

      {/* 右键菜单 */}
      {contextId && (
        <div
          className="fixed z-50 bg-white/95 backdrop-blur-sm rounded-lg shadow-lg border border-gray-200 py-1 min-w-28"
          style={{ left: contextPos.x, top: contextPos.y }}
          onClick={() => setContextId(null)}
        >
          {contextId && (
            <>
              <button
                className="block w-full text-left px-3 py-1.5 text-xs hover:bg-blue-50 cursor-pointer"
                onClick={() => {
                  const name = prompt('子文件夹名称：')
                  if (name?.trim()) onCreate(name.trim(), contextId)
                  setContextId(null)
                }}
              >
                新建子文件夹
              </button>
              <button
                className="block w-full text-left px-3 py-1.5 text-xs hover:bg-blue-50 cursor-pointer"
                onClick={() => {
                  const folder = folders.find(f => f.id === contextId)
                  const name = prompt('重命名：', folder?.name)
                  if (name?.trim()) onRename(contextId, name.trim())
                  setContextId(null)
                }}
              >
                重命名
              </button>
              <button
                className="block w-full text-left px-3 py-1.5 text-xs hover:bg-red-50 text-red-500 cursor-pointer"
                onClick={() => {
                  if (confirm('确定删除此文件夹？')) onDelete(contextId)
                  setContextId(null)
                }}
              >
                删除
              </button>
            </>
          )}
        </div>
      )}
    </div>
  )
}
