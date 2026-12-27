## 简体中文汉化包 · KaM Remake r16397

**[下载汉化主包](https://github.com/Aduidd/kam_remake/releases/download/zh-CN-v1.0.0/KaM-Remake-r16397-zh-CN-v1.0.0.zip)**　·　[下载可选工具](https://github.com/Aduidd/kam_remake/releases/download/zh-CN-v1.0.0/KaM-Remake-r16397-zh-CN-tools-v1.0.0.zip)　·　[发行说明与校验值](https://github.com/Aduidd/kam_remake/releases/tag/zh-CN-v1.0.0)

这是社区维护的非官方文字补丁，适用于 **Windows 版 KaM Remake r16397**。主包可直接解压安装，无需编译或安装 Node.js。请下载上面的 ZIP，GitHub 自动生成的 Source code 压缩包是项目源码。

### 安装主包

1. 先安装并启动一次正版《骑士与商人：农民起义》，再单独安装 [KaM Remake](https://www.kamremake.com/download/)。检查版本号为 **r16397**。本补丁不含游戏程序、配音或关卡资源。
2. 完全退出重制版，备份整个游戏目录。找到包含 `KaM_Remake.exe` 的文件夹，**不要复制到 Steam 原版或 HD 版目录**。如果以前改过单人地图名称，先还原英文名。
3. 解压主包，把 `game` **里面的** `data`、`Campaigns`、`Maps` 和 `Tutorials` 四个文件夹复制到重制版目录，合并文件夹并覆盖同名文件。检查 `KaM_Remake.exe` 旁边有 `data/text/text.chn.libx`，不要多套一层 `game`。
4. 启动 `KaM_Remake.exe`，在 **Options → Language** 选择 **Chinese（中文）**，确认后重启。进入城镇教程检查提示。旧存档里已经收到的消息可能保留原排版。

### 主包里的可选内容

| 目录 | 用途与安装方式 |
| --- | --- |
| `optional/multiplayer/MapsMP` | 多人地图译文。**默认跳过**，保留现有联机地图校验值。联机玩家建议使用完全相同的地图及补丁版本。需要时备份原 `MapsMP`，把此目录合并到游戏根目录的 `MapsMP`。出现地图版本不一致时，退出游戏并换回原目录。 |
| `optional/community/Campaigns` | 《KamStar：序章》《开拓新大陆》《男爵的复仇》《分裂的王国》的译文。先安装[对应的社区战役资源](https://github.com/Aduidd/kam_remake_maps/tree/750f180ffda572d86bf07b19e20146f6850f8a3f/CampaignsCommunity)，只将已有战役对应的子目录合并到游戏的 `Campaigns`。战役目录下应已有 `info.cmp`。 |

### 可选工具 · 字体补字与单人地图中文名

主包已使用原版字体可显示的标点。想给其他中文内容补齐符号，或让单人地图列表显示中文标题时，再下载工具包。

1. 先装主包，退出游戏。工具需要 Windows 和 [Node.js 20 或更高版本](https://nodejs.org/)，无需安装其他依赖。
2. 解压工具包，将整个 `KaM-zh-CN-tools` 文件夹放在 `KaM_Remake.exe` 旁边，双击里面的 `Start.cmd`。如果 Node.js 装在非默认位置，在此文件夹中运行 `node menu.cjs`。
3. 核对显示的游戏路径，选择下表中的一项，输入 `Y` 确认。再次打开工具可执行另一项。操作只作用于这份游戏，工具不修改 `MapsMP`、游戏程序或存档。

| 操作 | 效果及影响 | 还原 |
| --- | --- | --- |
| 1 补齐字体符号 | 从玩家本机的六份 r16397 原版字体生成补丁，补齐全角括号、乘号、箭头、全角斜杠、中点和右单引号。所有语言共享这些字体，已有字形保持不变。 | 2 还原原版字体 |
| 3 中文地图名 | 将 44 张单人地图的目录及配套文件改为中文名。单人游戏和编辑器都生效，切换语言后仍显示中文，排序可能变化。 | 4 恢复英文地图名 |

工具会在游戏目录的 `KaM-zh-CN-backup` 中保留备份，请妥善保存。**更新游戏或按英文路径覆盖地图前，先用 4 恢复英文名**，更新字体前先用 2 还原。遇到版本不符、目录缺失或重名时，先检查游戏版本和目录，勿强行覆盖。

### 卸载与反馈

先退出游戏并撤销已启用的工具选项。要移除文字补丁，请先另存新存档和自制地图，再换回安装前备份的完整目录。反馈时请提供游戏版本、关卡名、复现步骤和截图。

本版合计 4,430 条有效文本，含可选内容。优化 24 条教程和 280 条单人战役消息的断行。经过文件、字体及文本检查，尚未对所有关卡和联机组合做实机测试。

---

# KaM Remake project


# 🏹 About

The KaM Remake mod reinvigorates the original “Knights and Merchants: The Shattered Kingdom” strategy game, adding extra features and modernizing the game.

See also our website: <http://www.kamremake.com/about/>

## 🗡️ Readme and installation guide

[🇬🇧 English](Docs/Readme/getting-started_eng.md)
[🇵🇱 Polski](Docs/Readme/getting-started_pol.md)
[🇩🇪 Deutsch](Docs/Readme/getting-started_ger.md)
[🇷🇺 Русский](Docs/Readme/getting-started_rus.md)

## 📜 Key features

- multiplayer with support for up to 12 players, spectators, map/save transfers in lobby, randomly generated maps - and much more...
- modern screen resolution and zoom in/out
- tons of community maps for singleplayer and multiplayer - including custom co-op maps and campaigns
- AI for scenarios and skirmish maps reworked from scratch
- scripting for deep customisation of "special maps"

## ⚔️ Downloads

The latest stable version is always available at <https://www.kamremake.com/download/>

## 🏰 Community and Feedback

Join our community at <https://discord.gg/UkkYceR>. We would love your comments, suggestions, compliments, etc.
If you can offer some help in Delphi coding, menu design, documentation, graphics, sounds, translation or ideas for improvement - please drop us an email or write on Discord. 

# ⛏️ Technical details and contributing code to KaM Remake

See [here](Docs/Readme/technical.md)







 


