import initSqlJs, { Database } from 'sql.js'
import { app } from 'electron'
import { join, dirname } from 'path'
import * as fs from 'fs'

let db: Database | null = null
let dbPath: string
let imagesDir: string

const SCHEMA = `
CREATE TABLE IF NOT EXISTS clips (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  type TEXT NOT NULL,
  content TEXT,
  image_path TEXT,
  created_at INTEGER NOT NULL,
  is_pinned INTEGER DEFAULT 0,
  is_favorite INTEGER DEFAULT 0,
  folder_id INTEGER
);

CREATE TABLE IF NOT EXISTS folders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  parent_id INTEGER,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
`

function save() {
  if (!db) return
  const data = db.export()
  fs.mkdirSync(dbPath ? join(dbPath, '..') : '', { recursive: true })
  fs.writeFileSync(dbPath, Buffer.from(data))
}

export async function initDatabase(): Promise<void> {
  const userData = app.getPath('userData')
  dbPath = join(userData, 'clipboard.db')
  imagesDir = join(userData, 'images')

  fs.mkdirSync(userData, { recursive: true })
  fs.mkdirSync(imagesDir, { recursive: true })

  const SQL = await initSqlJs({
    locateFile: (file: string) => {
      // 开发模式：从 node_modules 加载
      const devPath = join(__dirname, '../../node_modules/sql.js/dist', file)
      if (fs.existsSync(devPath)) return devPath
      // 生产模式：从 resources 加载
      return join(process.resourcesPath, file)
    }
  })

  if (fs.existsSync(dbPath)) {
    const buf = fs.readFileSync(dbPath)
    db = new SQL.Database(buf)
  } else {
    db = new SQL.Database()
  }

  db.run(SCHEMA)

  // 默认设置
  const existing = db.exec("SELECT value FROM settings WHERE key = 'retention_days'")
  if (existing.length === 0 || existing[0].values.length === 0) {
    db.run("INSERT INTO settings (key, value) VALUES ('retention_days', '3')")
  }

  save()
}

export function getDb(): Database {
  if (!db) throw new Error('Database not initialized')
  return db
}

export function getImagesDir(): string {
  return imagesDir
}

// === Clips ===

export function addClip(clip: {
  type: string
  content?: string | null
  image_path?: string | null
  folder_id?: number | null
}): any {
  if (!db) throw new Error('Database not initialized')
  const now = Date.now()
  db.run(
    'INSERT INTO clips (type, content, image_path, created_at, folder_id) VALUES (?, ?, ?, ?, ?)',
    [clip.type, clip.content || null, clip.image_path || null, now, clip.folder_id ?? null]
  )
  save()
  const result = db.exec('SELECT last_insert_rowid() as id')
  const id = result[0].values[0][0] as number
  return { id, ...clip, created_at: now, is_pinned: 0, is_favorite: 0 }
}

export function getClips(params?: {
  folderId?: number | null
  search?: string
  favorite?: boolean
}): any[] {
  if (!db) throw new Error('Database not initialized')
  const conditions: string[] = []
  const values: any[] = []

  if (params?.folderId !== undefined) {
    conditions.push('folder_id = ?')
    values.push(params.folderId)
  }
  if (params?.favorite) {
    conditions.push('is_favorite = 1')
  }
  if (params?.search) {
    conditions.push("type = 'text' AND content LIKE ?")
    values.push(`%${params.search}%`)
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''
  const sql = `
    SELECT c.*, f.name as folder_name
    FROM clips c
    LEFT JOIN folders f ON c.folder_id = f.id
    ${where}
    ORDER BY c.is_pinned DESC, c.created_at DESC
    LIMIT 200
  `
  const result = db.exec(sql, values)
  if (result.length === 0) return []
  return rowsToObjects(result[0])
}

export function getClipById(id: number): any | null {
  if (!db) throw new Error('Database not initialized')
  const result = db.exec(
    'SELECT c.*, f.name as folder_name FROM clips c LEFT JOIN folders f ON c.folder_id = f.id WHERE c.id = ?',
    [id]
  )
  if (result.length === 0 || result[0].values.length === 0) return null
  return rowsToObjects(result[0])[0]
}

export function deleteClip(id: number): void {
  if (!db) throw new Error('Database not initialized')
  // 删除关联的图片文件
  const result = db.exec('SELECT image_path FROM clips WHERE id = ?', [id])
  if (result.length > 0 && result[0].values.length > 0) {
    const imagePath = result[0].values[0][0] as string | null
    if (imagePath && fs.existsSync(imagePath)) {
      fs.unlinkSync(imagePath)
    }
  }
  db.run('DELETE FROM clips WHERE id = ?', [id])
  save()
}

export function updateClip(id: number, data: any): void {
  if (!db) throw new Error('Database not initialized')
  const fields: string[] = []
  const values: any[] = []
  for (const [key, value] of Object.entries(data)) {
    fields.push(`${key} = ?`)
    values.push(value)
  }
  if (fields.length === 0) return
  values.push(id)
  db.run(`UPDATE clips SET ${fields.join(', ')} WHERE id = ?`, values)
  save()
}

export function pinClip(id: number, pinned: boolean): void {
  updateClip(id, { is_pinned: pinned ? 1 : 0 })
}

export function favoriteClip(id: number, favorite: boolean): void {
  updateClip(id, { is_favorite: favorite ? 1 : 0 })
}

export function moveClip(id: number, folderId: number | null): void {
  updateClip(id, { folder_id: folderId })
}

// === Folders ===

export function getFolders(): any[] {
  if (!db) throw new Error('Database not initialized')
  const result = db.exec('SELECT * FROM folders ORDER BY name')
  if (result.length === 0) return []
  return rowsToObjects(result[0])
}

export function createFolder(name: string, parentId?: number | null): any {
  if (!db) throw new Error('Database not initialized')
  const now = Date.now()
  db.run(
    'INSERT INTO folders (name, parent_id, created_at) VALUES (?, ?, ?)',
    [name, parentId ?? null, now]
  )
  save()
  const result = db.exec('SELECT last_insert_rowid() as id')
  const id = result[0].values[0][0] as number
  return { id, name, parent_id: parentId ?? null, created_at: now }
}

export function renameFolder(id: number, name: string): void {
  if (!db) throw new Error('Database not initialized')
  db.run('UPDATE folders SET name = ? WHERE id = ?', [name, id])
  save()
}

export function deleteFolder(id: number): void {
  if (!db) throw new Error('Database not initialized')
  // 将文件夹内的 clips 移到未分类
  db.run('UPDATE clips SET folder_id = NULL WHERE folder_id = ?', [id])
  // 将子文件移到根级别
  db.run('UPDATE folders SET parent_id = NULL WHERE parent_id = ?', [id])
  db.run('DELETE FROM folders WHERE id = ?', [id])
  save()
}

// === Settings ===

export function getSetting(key: string): string | null {
  if (!db) throw new Error('Database not initialized')
  const result = db.exec('SELECT value FROM settings WHERE key = ?', [key])
  if (result.length === 0 || result[0].values.length === 0) return null
  return result[0].values[0][0] as string
}

export function setSetting(key: string, value: string): void {
  if (!db) throw new Error('Database not initialized')
  db.run(
    'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = ?',
    [key, value, value]
  )
  save()
}

export function getAllSettings(): Record<string, string> {
  if (!db) throw new Error('Database not initialized')
  const result = db.exec('SELECT * FROM settings')
  if (result.length === 0) return {}
  const settings: Record<string, string> = {}
  for (const row of result[0].values) {
    settings[row[0] as string] = row[1] as string
  }
  return settings
}

// === Cleanup ===

export function cleanExpired(): number {
  if (!db) throw new Error('Database not initialized')
  const retentionDays = parseInt(getSetting('retention_days') || '3', 10)
  const cutoff = Date.now() - retentionDays * 24 * 60 * 60 * 1000

  // 先获取过期记录中的图片路径
  const result = db.exec(
    "SELECT image_path FROM clips WHERE type = 'image' AND created_at < ? AND is_pinned = 0",
    [cutoff]
  )
  if (result.length > 0) {
    for (const row of result[0].values) {
      const imagePath = row[0] as string | null
      if (imagePath && fs.existsSync(imagePath)) {
        try { fs.unlinkSync(imagePath) } catch (_) { /* ignore */ }
      }
    }
  }

  // 删除过期记录（置顶的不删）
  db.run('DELETE FROM clips WHERE created_at < ? AND is_pinned = 0', [cutoff])
  const changes = db.getRowsModified()
  if (changes > 0) save()
  return changes
}

// === Utility ===

function rowsToObjects(result: { columns: string[]; values: any[][] }): Record<string, any>[] {
  return result.values.map(row => {
    const obj: Record<string, any> = {}
    result.columns.forEach((col, i) => {
      obj[col] = row[i]
    })
    return obj
  })
}
