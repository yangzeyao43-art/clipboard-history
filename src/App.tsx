import { useState, useCallback } from 'react'
import Layout from './components/Layout'
import SearchBar from './components/SearchBar'
import ClipCardList from './components/ClipCardList'
import SettingsDialog from './components/SettingsDialog'
import { useClips } from './hooks/useClips'

export default function App() {
  const [search, setSearch] = useState('')
  const [folderId, setFolderId] = useState<number | null | undefined>(undefined)
  const [favoriteOnly, setFavoriteOnly] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)

  const params = favoriteOnly
    ? { favorite: true }
    : { folderId, search: search || undefined }

  const { clips, loading, pin, fav, remove, move, paste } = useClips(params)

  const handleSearch = useCallback((keyword: string) => {
    setSearch(keyword)
    if (keyword) {
      // 搜索时清除文件夹过滤
      setFolderId(undefined)
      setFavoriteOnly(false)
    }
  }, [])

  const handleSelectAll = () => {
    setFolderId(undefined)
    setFavoriteOnly(false)
    setSearch('')
  }

  const handleSelectFavorite = () => {
    setFolderId(undefined)
    setFavoriteOnly(true)
    setSearch('')
  }

  const handleSelectUncategorized = () => {
    setFolderId(null)
    setFavoriteOnly(false)
    setSearch('')
  }

  const handleSelectFolder = (id: number | null) => {
    setFolderId(id)
    setFavoriteOnly(false)
    setSearch('')
  }

  return (
    <div className="h-screen flex flex-col glass-surface rounded-xl overflow-hidden">
      <header className="drag-region flex items-center justify-between px-3 py-1.5">
        <span className="text-xs font-semibold text-gray-500 ml-2">剪贴板历史</span>
        <div className="flex items-center gap-1.5 no-drag pr-1">
          <button
            className="w-5 h-5 flex items-center justify-center rounded text-gray-400
                       hover:text-gray-600 hover:bg-gray-100 cursor-pointer text-xs"
            onClick={() => setSettingsOpen(true)}
            title="设置"
          >
            ⚙
          </button>
          <button
            className="w-2.5 h-2.5 rounded-full bg-amber-400/90 hover:bg-amber-400 cursor-pointer transition-colors"
            onClick={() => window.api?.minimizeWindow()}
            title="最小化"
          />
          <button
            className="w-2.5 h-2.5 rounded-full bg-emerald-400/90 hover:bg-emerald-400 cursor-pointer transition-colors"
            onClick={() => window.api?.maximizeWindow()}
            title="最大化"
          />
          <button
            className="w-2.5 h-2.5 rounded-full bg-red-400/90 hover:bg-red-400 cursor-pointer transition-colors"
            onClick={() => window.api?.closeWindow()}
            title="关闭"
          />
        </div>
      </header>

      <Layout
        activeFolder={folderId as number | null}
        activeFavorite={favoriteOnly}
        onSelectAll={handleSelectAll}
        onSelectFavorite={handleSelectFavorite}
        onSelectUncategorized={handleSelectUncategorized}
        onSelectFolder={handleSelectFolder}
      >
        <SearchBar onSearch={handleSearch} />
        <ClipCardList
          clips={clips}
          loading={loading}
          onPin={pin}
          onFav={fav}
          onDelete={remove}
          onMove={move}
          onPaste={paste}
        />
      </Layout>

      <SettingsDialog open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  )
}
