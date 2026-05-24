import { useState, useEffect } from 'react'

interface SearchBarProps {
  onSearch: (keyword: string) => void
}

export default function SearchBar({ onSearch }: SearchBarProps) {
  const [value, setValue] = useState('')

  useEffect(() => {
    const timer = setTimeout(() => onSearch(value.trim()), 200)
    return () => clearTimeout(timer)
  }, [value, onSearch])

  return (
    <div className="px-3 pt-3 pb-1">
      <div className="relative">
        <input
          type="text"
          value={value}
          onChange={e => setValue(e.target.value)}
          placeholder="搜索..."
          className="w-full h-7 pl-7 pr-2 text-xs bg-white/40 border border-white/50 rounded-lg
                     placeholder:text-gray-400 focus:outline-none focus:border-blue-400/50
                     focus:bg-white/60 transition-colors"
        />
        <svg
          className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400"
          fill="none" stroke="currentColor" viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        {value && (
          <button
            className="absolute right-1.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs cursor-pointer"
            onClick={() => setValue('')}
          >
            ✕
          </button>
        )}
      </div>
    </div>
  )
}
