# Orbit Ink　·　日冕

**一张《冰与火之舞》自制谱，和最后副歌里 14.77 秒的活字实验。**

![金色立体活字、红蓝双球、轨道与键雨](docs/cover.jpg)

在 **EXECUTION** 里，**U** 和 **I** 之间隔着一个 **T**。每按一下，T 就往地里沉一点。镜头翻到地板背面，才看见它在另一个人面前长了出来。

这一段里，左右手各代表一个人。键雨记录他们什么时候出手，场景里的两只手把同一组按键变成动作。最后一串鼓花到来时，两边终于一起敲了下去。

**130 BPM　·　1,237 击　·　224 组双押　·　32 组三押**

原曲 [Mili](https://projectmili.com/)《world.execute(me);》　／　游戏 [A Dance of Fire and Ice](https://store.steampowered.com/app/977950/)

## 从哪里看起

| 想做什么 | 入口 |
| --- | --- |
| 逐帧看一遍，关掉特效对比 | 如果 Release 提供了 `OrbitInk-Studio.zip`，解压后打开 `Studio.html`。也可[从源码生成](visuals/README.md) |
| 看懂 U、T、I 的联动 | [分镜与代码导读](docs/inside.md) |
| 把这段代码交给 AI 一起研究 | [参考使用说明](LICENSE.md) · [建议阅读顺序和提问示例](docs/inside.md#给-ai-的阅读提示) |
| 已经有玩家包，想开始手打 | [导入自己的音源和练习](docs/play.md) |

这个仓库提供独立的**无声副歌示例**和[离线音源导入工具](installer/Setup.html)。示例保留立体字、镜头、手部、粒子、双球、轨道和键雨，替换了部分文字，省去歌词层。源码压缩包不含完整 MV、游戏谱包、歌曲音频或自动按键工具。玩家包如有开放，会单独列在 Releases。

> 有快速闪光、错位和旋转画面。预览器默认暂停。对频闪敏感请避免播放动态片段。

## 创作与致谢

由人确定主题、反复试听、调谱、审片并完成实机录制。**使用生成式 AI 辅助创作**，包括 GPT / Codex 与 Claude 参与的代码、视觉设计及素材。演示采用宏，网页键雨按演示指法数据绘制。手打无需宏。

制作期间参考了 [MisakaZentai 的 DSH PV](https://github.com/MisakaZentai/world-execute-me-dsh-pv) 和 [Nyankomintsu 的 Lyric MV](https://github.com/Nyankomintsu/world-execute-me-lyric-mv)。感谢两位作者公开创作过程。

非官方同人项目，与音乐及游戏的权利人无隶属关系。原曲、歌词及录音权利归相关权利人。原创代码的参考范围见 [LICENSE.md](LICENSE.md)，编码器的许可见 [NOTICE](installer/vendor/NOTICE.txt)。
