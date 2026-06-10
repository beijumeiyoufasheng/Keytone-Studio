# Keytone Studio 发现记录

## 项目现状
- 当前目录：`C:\code\Keytone Studio`
- 现有文件只有 `键盘声音乐器设计文档.md`。
- 未发现 `.git` 仓库。

## 规格摘要
- 平台：浏览器单页应用。
- 核心模块：文本输入、虚拟键盘、预设切换、录制/停止/回放、可视化区域。
- 音色预设：Lo-fi Coding、Rain Room、Cyber Terminal。
- 映射：字母为旋律，数字为鼓/低音，空格/回车/Backspace 为特殊声音，修饰键只调制不发声，方向键控制音阶/滤波。
- 录制：保存事件流，不默认保存完整文本。
- 技术建议：Vite + TypeScript + Tone.js 或 Web Audio + Canvas。

## 实施判断
- 使用 Web Audio API 能覆盖 MVP 发声、音量、效果和节点释放需求。
- 纯逻辑模块先用单元测试覆盖，浏览器音频和绘图通过类型检查与构建验证。

## 最终实现摘要
- `src/core`：按键映射、预设、打字速度分析、录制 JSON 事件流。
- `src/audio`：Sequencer 支持即时/量化调度，SynthEngine 使用 Web Audio 发声音符、鼓点、脉冲、和弦和 glitch。
- `src/visuals`：Canvas 粒子/节奏轨与虚拟键盘热力反馈。
- `src/app.ts`：单页 UI、音频启动、预设/音阶/音量/量化控制、录制/停止/回放/清空、JSON 导入导出。
