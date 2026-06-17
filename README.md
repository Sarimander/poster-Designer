# 在线海报设计器

一个支持向画布添加文本、形状、图片并进行编辑排版的在线海报设计工具。采用三栏布局（左侧素材面板 + 中间画布区 + 右侧属性面板）。

## 技术栈

| 端 | 技术 |
| --- | --- |
| 前端 | Vite + Vue3 + TypeScript + Tailwind CSS + Pinia + Vue Router + fabric.js |
| 后端 | Go + Gin + GORM + SQLite（纯 Go 驱动 `glebarez/sqlite`，免 CGO）|
| 鉴权 | JWT（有效期 7 天，支持连续多日会话）|
| 存储 | 图片上传支持本地存储降级 / 阿里云 OSS 直传；AI 生图对接阿里云百炼 |

## 目录结构

```
.
├── backend/        Go + Gin + GORM 后端
│   ├── main.go     入口与路由
│   ├── config/     配置（环境变量）
│   ├── models/     数据模型 User / Poster
│   ├── database/   SQLite 初始化与迁移
│   ├── auth/       JWT 生成与解析
│   ├── middleware/ 鉴权中间件
│   └── handlers/   auth / poster / upload(OSS) / ai 接口
└── frontend/       Vite + Vue3 前端
    └── src/
        ├── api/        axios 封装与接口
        ├── stores/     Pinia（auth）
        ├── core/       PosterEditor 画布引擎（fabric.js）、形状库、常量
        ├── components/ TopBar、left/ 素材面板、right/ 属性面板、CanvasStage
        └── views/      Login 登录注册、Editor 编辑器主页面
```

## 快速开始

### 1. 启动后端（默认 http://localhost:8080）

```bash
cd backend
go mod tidy
go run .
```

> 不配置任何环境变量即可运行。如需启用阿里云 OSS 直传或百炼 AI 生图，复制 `.env.example` 并填写对应密钥（参见文件注释）。

### 2. 启动前端（默认 http://localhost:5173）

```bash
cd frontend
npm install
npm run dev
```

前端通过 Vite 代理把 `/api` 转发到后端 `localhost:8080`，无需额外配置跨域。

打开浏览器访问 http://localhost:5173 ，注册账号后即可进入编辑器。

## 后端接口

| 方法 | 路径 | 说明 | 鉴权 |
| --- | --- | --- | --- |
| POST | `/api/register` | 注册并返回 token | 否 |
| POST | `/api/login` | 登录并返回 token | 否 |
| GET | `/api/me` | 当前用户信息 | 是 |
| GET | `/api/posters` | 当前用户海报列表 | 是 |
| POST | `/api/posters` | 新建海报 | 是 |
| GET | `/api/posters/:id` | 海报详情（含画布数据）| 是 |
| PUT | `/api/posters/:id` | 更新（自动保存）| 是 |
| DELETE | `/api/posters/:id` | 删除 | 是 |
| POST | `/api/upload` | 本地图片上传（OSS 降级方案）| 是 |
| GET | `/api/oss/policy` | OSS 直传签名（未配置时返回 ossEnabled=false）| 是 |
| POST | `/api/ai/image` | AI 文生图代理（未配置 key 时返回占位图）| 是 |

## 功能清单（对应需求）

- **登录 / 注册**：JWT 鉴权，按用户区分并持久化海报到 SQLite。
- **页面布局**：顶部工具栏（Logo、撤销/重做、退出、下载）、左侧竖向 Tab 素材面板、中间可缩放画布、右侧动态属性面板。
- **画布功能**：默认 600×800，可改宽高并支持锁定宽高比；背景支持纯色（颜色选择器 + 推荐色板）与贴图；支持重置背景。
- **文本元素**：添加文本、字体/字号/颜色、加粗/斜体/下划线/删除线、对齐、字间距/行间距、透明度、阴影；双击直接编辑内容。
- **形状元素**：SVG 素材分「基础」「节日」「其它」三类；选中后可改背景色、描边、阴影。
- **图片元素**：预设素材、本地上传（OSS/本地）、AI 生图；可替换图片、翻转、描边、阴影、透明度。
- **通用操作**：选中框 + 控制手柄，拖拽移动并显示智能对齐辅助线，缩放、旋转，右键图层菜单（上移/下移/置顶/置底），排版对齐（水平/垂直居中等）。
- **撤销与重做**：记录操作历史，无可撤销/重做时按钮置灰，支持 Ctrl+Z / Ctrl+Y。
- **下载导出**：将画布导出为 PNG（2 倍清晰度）。
- **自动保存**：编辑后防抖自动保存到后端，顶部显示保存状态。

## 说明

- 形状/图片素材使用了占位 SVG 与在线占位图（picsum），可按需替换为项目真实素材。
- OSS 直传与百炼生图为可选增强，未配置密钥时分别降级为本地上传与占位图，保证开箱即用。
