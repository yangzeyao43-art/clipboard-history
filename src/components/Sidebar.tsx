import FolderTree from './FolderTree'
import { useFolders } from '../hooks/useFolders'

interface SidebarProps {
  activeFolder: number | null
  activeFavorite: boolean
  onSelectAll: () => void
  onSelectFavorite: () => void
  onSelectUncategorized: () => void
  onSelectFolder: (id: number | null) => void
}

export default function Sidebar({
  activeFolder,
  activeFavorite,
  onSelectAll,
  onSelectFavorite,
  onSelectUncategorized,
  onSelectFolder
}: SidebarProps) {
  const { folders, create, rename, remove } = useFolders()

  const linkClass = (active: boolean) =>
    `block w-full text-left px-4 py-1.5 text-xs rounded-md transition-colors cursor-pointer ${
      active
        ? 'bg-sidebar-active text-sidebar-active-text font-medium'
        : 'text-gray-600 hover:bg-sidebar-hover'
    }`

  return (
    <aside className="w-40 shrink-0 flex flex-col glass-surface-light border-r border-white/30 py-3">
      <nav className="px-3 space-y-0.5">
        <button className={linkClass(activeFolder === undefined && !activeFavorite)} onClick={onSelectAll}>
          全部
        </button>
        <button className={linkClass(activeFavorite)} onClick={onSelectFavorite}>
          收藏
        </button>
        <button className={linkClass(activeFolder === null && !activeFavorite)} onClick={onSelectUncategorized}>
          未分类
        </button>
      </nav>

      <div className="mt-4 flex-1 overflow-y-auto">
        <div className="flex items-center justify-between px-3 mb-1">
          <span className="text-[10px] text-gray-400 font-medium">文件夹</span>
          <button
            className="text-gray-400 hover:text-blue-500 text-xs leading-none cursor-pointer"
            onClick={() => {
              const name = prompt('文件夹名称：')
              if (name?.trim()) create(name.trim())
            }}
            title="新建文件夹"
          >
            +
          </button>
        </div>
        <FolderTree
          folders={folders}
          activeFolder={activeFolder}
          onSelect={onSelectFolder}
          onCreate={create}
          onRename={rename}
          onDelete={remove}
        />
      </div>
    </aside>
  )
}
