# Keytone Studio MVP 实施计划

## 目标
根据 `键盘声音乐器设计文档.md` 实现浏览器单页 MVP：输入捕获、按键到音乐事件映射、三套预设、虚拟键盘/Canvas 可视化、事件流录制回放和 JSON 导入导出。

## 状态
| 阶段 | 内容 | 状态 |
| --- | --- | --- |
| 1 | 项目勘察与规格提取 | complete |
| 2 | 创建 Vite + TypeScript 项目骨架与测试框架 | complete |
| 3 | TDD 实现核心逻辑：KeyMapper、TypingAnalyzer、RecordingController | complete |
| 4 | 实现 Web Audio SynthEngine 与 Sequencer | complete |
| 5 | 实现 UI、Canvas 可视化、虚拟键盘与控制栏 | complete |
| 6 | 运行测试、类型检查和构建验证 | complete |
| 7 | 添加界面语言切换 | complete |
| 8 | 完善中文覆盖、键盘声音预览和录制停止提示 | complete |
| 9 | 重设计为单屏演奏台 UI | complete |
| 10 | 修复右侧录制按钮与键盘声音预览重叠 | complete |
| 11 | 修复底部键盘遮挡音符动画 | complete |
| 12 | 将键盘声音预览移到底部键盘窗口左右并排 | complete |
| 13 | 底部键盘声音预览完整展开不滚动 | complete |
| 14 | 优化键盘声音预览响应式宽度 | complete |

## 决策
- 使用现有设计文档作为已批准规格。
- 使用 Vite + TypeScript + 原生 Web Audio + Canvas。设计文档允许 Web Audio；当前空项目用原生 API 可减少依赖和网络阻塞。
- 默认不保存用户输入文本，只录制键位、时间、事件类型、velocity、preset 和 scale。
- 当前目录不是 Git 仓库，因此不执行提交步骤。

## 遇到的错误
| 错误 | 尝试次数 | 解决方案 |
| --- | --- | --- |
| `task_plan.md` / `progress.md` / `findings.md` 不存在 | 1 | 创建规划文件 |
| 当前目录不是 Git 仓库 | 1 | 记录限制，不执行 git commit |
| 沙箱内 Vitest 启动 esbuild 子进程失败 `spawn EPERM` | 1 | 提权运行 `npm test` |
| 沙箱内 Vite 构建启动 esbuild 子进程失败 `spawn EPERM` | 8 | 提权运行 `npm run build` |
