# 数据库设计

## 数据库
- 类型：SQLite
- 库文件：`%APPDATA%/clipboard-history/data.db`
- 图片存储目录：`%APPDATA%/clipboard-history/images/`
- Node.js 库：`better-sqlite3`

---

## 表结构

### clips 表（剪贴板记录）

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | INTEGER | PRIMARY KEY AUTOINCREMENT | 自增主键 |
| type | TEXT | NOT NULL | "text" 或 "image" |
| content | TEXT | DEFAULT NULL | 文字内容（图片类型时为 NULL） |
| image_path | TEXT | DEFAULT NULL | 图片文件相对路径（文字类型时为 NULL） |
| created_at | INTEGER | NOT NULL | 复制时间戳（毫秒） |
| is_pinned | INTEGER | NOT NULL DEFAULT 0 | 是否置顶（0=否, 1=是） |
| is_favorite | INTEGER | NOT NULL DEFAULT 0 | 是否收藏（0=否, 1=是） |
| folder_id | INTEGER | DEFAULT NULL | 所属文件夹 ID，NULL 表示未分类 |
| source_app | TEXT | DEFAULT NULL | 来源应用名（可选，以后扩展） |

### folders 表（文件夹）

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | INTEGER | PRIMARY KEY AUTOINCREMENT | 自增主键 |
| name | TEXT | NOT NULL | 文件夹名称 |
| parent_id | INTEGER | DEFAULT NULL | 父文件夹 ID，NULL 为根级文件夹 |
| created_at | INTEGER | NOT NULL | 创建时间戳（毫秒） |

### settings 表（设置）

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| key | TEXT | PRIMARY KEY | 设置键名 |
| value | TEXT | NOT NULL | 设置值 |

---

## 默认设置

| key | value | 说明 |
|-----|-------|------|
| retention_days | 3 | 存储期限（1/3/7） |

---

## 常用查询

### 查询全部记录（含文件夹名）
```sql
SELECT c.*, f.name AS folder_name
FROM clips c
LEFT JOIN folders f ON c.folder_id = f.id
ORDER BY c.is_pinned DESC, c.created_at DESC;
```

### 模糊搜索
```sql
SELECT c.*, f.name AS folder_name
FROM clips c
LEFT JOIN folders f ON c.folder_id = f.id
WHERE c.type = 'text' AND c.content LIKE '%关键词%'
ORDER BY c.is_pinned DESC, c.created_at DESC;
```

### 查询收藏
```sql
SELECT c.*, f.name AS folder_name
FROM clips c
LEFT JOIN folders f ON c.folder_id = f.id
WHERE c.is_favorite = 1
ORDER BY c.is_pinned DESC, c.created_at DESC;
```

### 查询指定文件夹
```sql
SELECT c.*, f.name AS folder_name
FROM clips c
LEFT JOIN folders f ON c.folder_id = f.id
WHERE c.folder_id = ?
ORDER BY c.is_pinned DESC, c.created_at DESC;
```

### 查询未分类
```sql
SELECT c.* FROM clips c
WHERE c.folder_id IS NULL
ORDER BY c.is_pinned DESC, c.created_at DESC;
```

### 过期清理
```sql
DELETE FROM clips
WHERE created_at < ? AND is_pinned = 0 AND is_favorite = 0;
```
（`?` = 当前时间戳 - retention_days * 86400000 毫秒）
