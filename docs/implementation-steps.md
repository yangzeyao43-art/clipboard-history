# 实施步骤

## 总览

项目分 6 步推进，每步完成后验证通过再进入下一步。

---

## 第1步：项目脚手架搭建

**目标**：项目能启动，Electron 窗口能打开，Tailwind 生效。

**操作**：
1. 初始化 npm 项目（package.json）
2. 安装依赖（Electron, React, Vite, TypeScript, Tailwind, electron-vite）
3. 配置 electron-vite（主进程 + 预加载 + 渲染进程）
4. 配置 TypeScript（tsconfig.json）
5. 配置 Tailwind CSS
6. 创建入口文件：`electron/main.ts`, `electron/preload.ts`, `src/main.tsx`, `src/App.tsx`
7. 创建 `index.html`

**验证**：`npm run dev` 能打开 Electron 窗口，页面显示 "Hello Clipboard History"

---

## 第2步：数据层实现

**目标**：数据库可读写，过期可清理。

**操作**：
1. 实现 `electron/database.ts`：数据库初始化、建表
2. 实现 clips CRUD 方法
3. 实现 folders CRUD 方法
4. 实现 settings 读写方法
5. 实现过期清理逻辑
6. 通过 preload 桥接暴露给渲染进程

**验证**：通过渲染进程调用 API 能正常增删改查

---

## 第3步：主进程核心功能

**目标**：剪贴板监听、系统托盘、快捷键、开机自启全部工作。

**操作**：
1. `clipboard-monitor.ts`：定时 500ms 轮询剪贴板，文字/图片变化写入数据库
2. `tray-manager.ts`：创建托盘图标 + 点击弹出面板 + 右键菜单
3. `hotkey-manager.ts`：注册 Ctrl+Shift+V 全局快捷键
4. `auto-launch.ts`：Windows 注册表开机自启
5. `main.ts`：整合上述模块，单实例锁

**验证**：
- 复制文字/截图后数据库有记录
- 托盘图标显示正常
- Ctrl+Shift+V 弹出面板
- 重启后自动运行（检查注册表）

---

## 第4步：前端 UI 组件

**目标**：所有 UI 组件就位，静态展示完整。

**操作**：
1. Layout 布局（侧边栏 + 内容区 + 搜索栏）
2. Sidebar + FolderTree 组件
3. SearchBar 组件
4. ClipCard + ClipCardList 组件
5. ContextMenu 右键菜单组件
6. SettingsDialog 设置弹窗
7. 全局样式 + Tailwind 主题色配置

**验证**：UI 完整渲染，颜色布局符合设计规范

---

## 第5步：交互逻辑

**目标**：所有交互功能可用。

**操作**：
1. useClips hook：封装所有 clips 数据操作
2. useFolders hook：封装所有 folders 数据操作
3. 卡片点击 → 恢复剪贴板 + 隐藏面板
4. 右键菜单（置顶/收藏/删除/移动到文件夹）
5. 文件夹 CRUD（新建/重命名/删除）
6. 搜索栏实时过滤
7. 设置弹窗存储期限切换
8. 窗口失焦自动隐藏

**验证**：完整功能流程手动测试通过

---

## 第6步：打包与最终测试

**目标**：生成可安装的 Windows .exe。

**操作**：
1. 配置 electron-builder.yml
2. 准备应用图标（resources/icon.png）
3. `npm run build` 打包
4. 安装测试
5. 开机自启验证
6. 端到端功能测试

**验证**：安装包正常工作，所有功能可用

---

## 风险与注意事项

1. **better-sqlite3 原生编译**：Windows 上需要正确的编译工具链（node-gyp），可能需要安装 windows-build-tools
2. **剪贴板图片**：Electron clipboard API 对图片支持有限，可能需要使用 nativeImage
3. **全局快捷键冲突**：Ctrl+Shift+V 可能与其他软件冲突，提供修改选项
4. **单实例锁**：使用 app.requestSingleInstanceLock()
5. **窗口定位**：面板需要在托盘附近弹出，需计算托盘位置
