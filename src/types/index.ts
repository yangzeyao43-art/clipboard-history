export interface Clip {
  id: number
  type: 'text' | 'image'
  content: string | null
  image_path: string | null
  created_at: number
  is_pinned: number
  is_favorite: number
  folder_id: number | null
  folder_name?: string | null
}

export interface Folder {
  id: number
  name: string
  parent_id: number | null
  created_at: number
}

export type RetentionDays = 1 | 3 | 7
