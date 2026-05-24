# 历史剪贴板管理器 — 开发指引

## 项目概述

Windows 剪贴板历史管理器。Electron + React + TypeScript + SQLite。
自动记录复制内容（文字+截图），系统托盘运行，支持搜索、分类、管理。

## 文档索引

| 文档 | 路径 | 说明 |
|------|------|------|
| 需求文档 | [docs/requirements.md](docs/requirements.md) | 完整功能需求清单 |
| 技术选型 | [docs/tech-stack.md](docs/tech-stack.md) | 技术栈与选型理由 |
| 设计规范 | [docs/design-spec.md](docs/design-spec.md) | UI 配色、布局、组件规格 |
| 数据库设计 | [docs/database-schema.md](docs/database-schema.md) | 表结构、查询示例 |
| 实施步骤 | [docs/implementation-steps.md](docs/implementation-steps.md) | 分步执行计划 |

## 开发日志

开发日志位于 [dev-logs/](dev-logs/)，按日期命名（如 `2026-05-24.md`）。

**每天开始工作时**：
1. 先读取最新的开发日志，了解当前进度
2. 检查待办事项，确定当日工作内容

**每天结束工作时**：
3. 创建当日日志文件（如 `dev-logs/YYYY-MM-DD.md`）
4. 记录：今日完成项、待办事项、遇到的问题

## 工作规范

### 每次对话开始
- 读取 `docs/implementation-steps.md` 了解当前应该执行哪一步
- 读取最新开发日志了解进度
- 在动手前确认当前步骤的验证标准

### 每次对话结束
- 更新当日开发日志
- 标记已完成的任务
- 记录遇到的问题和解决方案

### 编写代码
- 所有新代码使用 TypeScript
- IPC 通信通过 preload.ts 桥接，不直接在渲染进程使用 Node.js API
- 数据库操作统一在 `electron/database.ts` 中
- UI 样式优先使用 Tailwind 类名，仅在必要时写自定义 CSS
- 配色严格遵循 `docs/design-spec.md` 中定义的色值

### 执行原则
- 每步完成后验证，确认无误再进入下一步
- 不要一口气做太多改动
- 遇到 better-sqlite3 编译问题，优先检查 node-gyp 和 windows-build-tools

## 项目结构

```
clipboard-history/
├── CLAUDE.md                # 本文件
├── package.json
├── electron-builder.yml     # 打包配置
├── tsconfig.json
├── tailwind.config.js
├── index.html
├── docs/                    # 项目文档
│   ├── requirements.md
│   ├── tech-stack.md
│   ├── design-spec.md
│   ├── database-schema.md
│   └── implementation-steps.md
├── dev-logs/                # 开发日志
│   └── YYYY-MM-DD.md
├── resources/               # 静态资源（图标等）
├── electron/                # Electron 主进程
│   ├── main.ts
│   ├── preload.ts
│   ├── clipboard-monitor.ts
│   ├── tray-manager.ts
│   ├── hotkey-manager.ts
│   ├── database.ts
│   └── auto-launch.ts
└── src/                     # React 渲染进程
    ├── main.tsx
    ├── App.tsx
    ├── types/index.ts
    ├── components/
    │   ├── Layout.tsx
    │   ├── Sidebar.tsx
    │   ├── FolderTree.tsx
    │   ├── SearchBar.tsx
    │   ├── ClipCardList.tsx
    │   ├── ClipCard.tsx
    │   ├── ContextMenu.tsx
    │   └── SettingsDialog.tsx
    ├── hooks/
    │   ├── useClips.ts
    │   └── useFolders.ts
    └── styles/
        └── index.css
```
