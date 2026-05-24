# 技术选型文档

## 技术栈总览

| 层 | 技术 | 版本 | 用途 |
|----|------|------|------|
| 桌面框架 | Electron | ^33.x | Windows 桌面应用框架 |
| 前端框架 | React | ^18.x | UI 组件开发 |
| 语言 | TypeScript | ^5.x | 类型安全 |
| 构建工具 | Vite | ^6.x | 快速开发构建 |
| Electron 构建 | electron-vite | ^2.x | Electron + Vite 集成 |
| UI 样式 | Tailwind CSS | ^4.x | 原子化 CSS 框架 |
| 数据库 | better-sqlite3 | ^11.x | 本地 SQLite |
| 打包工具 | electron-builder | ^25.x | 生成 Windows .exe |

## 选型理由

### Electron
- 成熟稳定的桌面应用框架
- 原生支持系统托盘、全局快捷键、开机自启
- 跨平台能力（未来可扩展到 Mac）
- 丰富社区和插件生态

### React + TypeScript
- 组件化开发，适合卡片列表等复杂 UI
- TypeScript 提供类型安全，减少运行时错误
- React 生态工具链完善

### Vite + electron-vite
- 极快的热更新开发体验
- electron-vite 专门优化了 Electron 主进程和渲染进程的构建

### better-sqlite3
- 同步 API，无需处理异步回调
- 比 sql.js 性能更好
- 原生 Node.js 模块，与 Electron 配合良好

### Tailwind CSS
- 原子化 CSS，快速构建 UI
- 自定义主题色方便（淡蓝 + 白色）
- 无需单独写 CSS 文件

## 运行环境
- 操作系统：Windows 10 / 11
- Node.js：>= 18.x
- npm：>= 9.x
