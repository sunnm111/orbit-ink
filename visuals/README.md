# 运行活字实验

同一套 Canvas 2D + WebGL 2 绘制逻辑有两个入口。它们均为无声示例。画面使用系统字体 Georgia，换平台时字体替代可能让字距和反射发生变化。

## 离线预览

已有 `Studio.html` 时直接用新版 Chrome 或 Edge 打开，开启硬件加速。拖时间轴或用方向键逐帧观察。按钮可以分别关闭光效、轨道与键雨。首次启动需解压内嵌纹理，播放跟随实际时间，设备较慢时会跳帧。

## 从源码构建

在含 `package.json` 的 `visuals` 目录里使用 Node.js 和 npm。本地验证环境为 Windows、Node.js 26。

```sh
npm ci --ignore-scripts
npm run build
```

打开新生成的 `Studio.html`。不要直接开 `viewer.html`，它是构建模板。修改 `src` 后重新执行构建并刷新页面。构建还会写出 Remotion 使用的 `compiled.js`。

| 命令 | 产物 |
| --- | --- |
| `npm run studio` | 在 Remotion Studio 预览 `OrbitInk` |
| `npm run still` | `out/cover.png`，局部第 38 帧 |
| `npm run render` | `out/OrbitInk.mp4`，1600 × 900，60 fps，共 886 帧 |

Remotion 首次渲染可能下载浏览器。已安装兼容的无头浏览器时，可用 `npm run still -- --browser-executable="浏览器完整路径"` 指定。默认渲染脚本使用软件 WebGL，完整导出可能较慢。

[分镜与代码导读](../docs/inside.md) · [Remotion 入口](index.jsx) · [打包脚本](build.cjs)

## 资源

构建脚本将 `duet.f16.gz` 无损解压到 `public/duet.f16`。这是 1920 × 1080 的 RGBA16F 纹理，每像素 8 字节。`lines.png` 和 `cells.png` 是分层着色用的贴图。需要一起保留。`data` 包含整曲运动与击键数据以保留击号索引，独立镜头的绘制范围只覆盖全片 9862–10747 帧。
