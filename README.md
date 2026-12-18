# Codex 3D 科普工坊

用 Codex 编排镜头，用 Three.js 搭建场景，用 GSAP 控制动作。你可以从一段解说词开始，也可以直接修改示例，导出 MP4、SRT 字幕和无字封面帧。

![机器人流水线、动圈耳机拆解和排行榜运镜](docs/preview.gif)

[下载 Skill 和两支示例视频](https://github.com/wbreal3/codex-3d-explainer/releases/latest/download/Codex3D-Skill.zip) · [安装与使用](安装与使用.md) · [镜头参数](codex-3d-explainer/references/production.md)

## 安装到 Codex

下载并解压后，把其中的 `codex-3d-explainer` 文件夹放到项目的 `.agents/skills/` 目录。确认文件位于 `.agents/skills/codex-3d-explainer/SKILL.md`，再在 Codex 中打开项目并新建会话。

也可以在项目根目录使用命令行安装。

```sh
npx skills add wbreal3/codex-3d-explainer -a codex -s codex-3d-explainer
```

### 第一条提示词

> 用 $codex-3d-explainer 做一段 22 秒的动圈耳机科普动画。先转半圈，再沿发声方向拆开。让磁铁保持静止，音圈带着振膜往复运动。标注振幅已放大，画出空气的疏密变化。检查每个镜头，导出视频和字幕。

## 直接运行示例

准备 Node.js 22 或更新版本、npm、Chrome、FFmpeg、FFprobe 和中文字体。在本仓库根目录运行以下命令。

```sh
node codex-3d-explainer/scripts/start.cjs ear-demo
cd ear-demo
npm ci
npm run check
npm run render
npm run render -- showcase.json
```

| 输出 | 内容 |
| --- | --- |
| `out/film/video.mp4` | 22.24 秒动圈耳机拆解，含字幕、配乐和音效，无旁白 |
| `out/showcase/video.mp4` | 15.8 秒无声镜头集，含机器人、流水线、骨牌、电脑和排行榜 |
| `out/film/clean-*.jpg` | 不带标题与字幕的候选帧 |

在复制出来的工程中修改 `film.json` 调整文案与时间，修改 `world.js` 或 `ranking.js` 调整模型和相机。做新选题时，让 Codex 按原理重建场景。若要加自己的旁白，在配置中设置 `voice` 为音频相对路径，并按实际音轨调整各镜头时长。

内置渲染器可以独立运行。没有安装旧版 HyperFrames 子技能也能跑示例。首次安装 npm 依赖需要联网。

## 许可

本项目原创代码及随附示例采用 [MIT 许可证](LICENSE)。第三方依赖遵循各自的许可证。
