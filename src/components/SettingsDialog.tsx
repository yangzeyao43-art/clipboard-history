import { useState, useEffect } from 'react'

interface SettingsDialogProps {
  open: boolean
  onClose: () => void
}

const RETENTION_OPTIONS = [
  { value: '1', label: '1 天' },
  { value: '3', label: '3 天' },
  { value: '7', label: '1 周' }
]

export default function SettingsDialog({ open, onClose }: SettingsDialogProps) {
  const [retention, setRetention] = useState('3')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (open) {
      window.api.getSetting('retention_days').then(v => {
        if (v) setRetention(v)
      })
      setSaved(false)
    }
  }, [open])

  if (!open) return null

  const handleSave = async () => {
    await window.api.setSetting('retention_days', retention)
    setSaved(true)
    setTimeout(() => setSaved(false), 1500)
  }

  return (
    <div
      className="absolute inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-white/90 backdrop-blur-md rounded-xl shadow-2xl border border-white/40
                   w-72 p-5"
        onClick={e => e.stopPropagation()}
      >
        <h2 className="text-sm font-semibold text-gray-700 mb-4">设置</h2>

        <div className="mb-4">
          <label className="block text-xs text-gray-500 mb-2">存储期限</label>
          <div className="flex gap-2">
            {RETENTION_OPTIONS.map(opt => (
              <button
                key={opt.value}
                className={`px-3 py-1 text-xs rounded-md cursor-pointer transition-colors ${
                  retention === opt.value
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
                onClick={() => setRetention(opt.value)}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <p className="text-[10px] text-gray-400 mt-1">到期自动清理（置顶项除外）</p>
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-gray-200">
          <button
            className="px-4 py-1.5 text-xs bg-blue-500 text-white rounded-lg
                       hover:bg-blue-600 transition-colors cursor-pointer"
            onClick={handleSave}
          >
            {saved ? '已保存' : '保存'}
          </button>
        </div>
      </div>
    </div>
  )
}
