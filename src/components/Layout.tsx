import Sidebar from './Sidebar'

interface LayoutProps {
  children: React.ReactNode
  activeFolder: number | null
  activeFavorite: boolean
  onSelectAll: () => void
  onSelectFavorite: () => void
  onSelectUncategorized: () => void
  onSelectFolder: (id: number | null) => void
}

export default function Layout({
  children,
  activeFolder,
  activeFavorite,
  onSelectAll,
  onSelectFavorite,
  onSelectUncategorized,
  onSelectFolder
}: LayoutProps) {
  return (
    <div className="flex h-full">
      <Sidebar
        activeFolder={activeFolder}
        activeFavorite={activeFavorite}
        onSelectAll={onSelectAll}
        onSelectFavorite={onSelectFavorite}
        onSelectUncategorized={onSelectUncategorized}
        onSelectFolder={onSelectFolder}
      />
      <div className="flex-1 flex flex-col min-w-0">
        {children}
      </div>
    </div>
  )
}
