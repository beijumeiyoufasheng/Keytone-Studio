# Keytone Studio

[English](./README.md) | 中文

Keytone Studio 是一个浏览器端键盘声音乐器。它会把键盘输入转换成音符、打击乐、可视化粒子、虚拟键盘热力反馈，以及可录制回放的事件流。

## 功能

- 支持字母、数字、空格、回车、退格和修饰键的键盘到音乐映射。
- 三套音色预设：Lo-fi Coding、Rain Room、Cyber Terminal。
- 支持五声音阶和小调音阶。
- 使用 Web Audio 合成声音，支持音量和量化控制。
- Canvas 实时可视化和虚拟键盘反馈。
- 支持录制、回放、清空、JSON 导出和 JSON 导入。
- 支持英文和中文界面语言切换。

## 环境要求

- 推荐 Node.js 20 或更新版本。
- npm，通常随 Node.js 一起安装。
- 支持 Web Audio 的现代浏览器。

## 安装

```bash
npm install
```

## 本地开发

启动 Vite 开发服务器：

```bash
npm run dev
```

打开：

```text
http://127.0.0.1:5173
```

浏览器通常要求用户先进行一次交互才允许播放音频。使用前请先点击 **Start Audio**。

## 质量检查

运行测试：

```bash
npm test
```

运行 TypeScript 类型检查：

```bash
npm run typecheck
```

构建生产版本：

```bash
npm run build
```

构建产物会输出到 `dist/`。

## 部署

Keytone Studio 是静态 Vite 应用，不需要后端服务。

1. 安装依赖：

   ```bash
   npm install
   ```

2. 构建应用：

   ```bash
   npm run build
   ```

3. 将 `dist/` 目录内容部署到任意静态托管服务。

常见部署目标：

- Vercel：导入仓库，构建命令使用 `npm run build`，输出目录设置为 `dist`。
- Netlify：构建命令使用 `npm run build`，发布目录设置为 `dist`。
- GitHub Pages：本地或 CI 构建后发布 `dist` 目录。
- 任意静态服务器：直接托管 `dist/index.html` 和生成的资源文件。

如果部署在子路径下，请在构建前修改 `vite.config.ts` 中的 Vite `base` 配置。

## 项目结构

```text
src/
  app.ts                    主应用界面和事件绑定
  audio/                    Sequencer 和 Web Audio 合成引擎
  core/                     映射、预设、录制、国际化、打字分析
  visuals/                  Canvas 可视化和虚拟键盘
tests/                      Vitest 单元测试和布局契约测试
```

## 说明

- 录制内容保存按键事件、时间、力度、预设、音阶和 BPM 元数据。
- 默认不会保存完整输入文本。
- `dist/`、`node_modules/` 等生成内容或依赖目录已被 Git 忽略。
