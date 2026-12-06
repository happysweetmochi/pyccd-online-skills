---
id: node-library-v3
domain: software
title: V3 节点库来源、配图与写入文本示例
description: 区分旧标准节点、标准 V3、网络镜像和用户库，排查节点不可见、ID 冲突和导出缺图。
keywords: ["标准节点V3","网络节点库","第三方节点","节点配图","wb_preview","写入文本","pyccd.v3.write_text","封面","节点导出"]
severity: info
updated: "2026-12-06"
alert: ""
---

# V3 节点库使用指南

## 节点来源与最小验证

路径相对 PyCCD 应用根目录。先查当前实例的节点来源，再决定是否编辑。节点来源和开发模式是两件事。

| 来源 | 目录 | 用途 |
|---|---|---|
| 旧标准节点 | `flow_nodes/nodes` | 沿用既有引用和加载方式，不因 V3 自动迁移 |
| 标准节点 V3 | `flow_nodes/标准节点V3` | 随软件发布，不直接编辑包源码 |
| 网络节点库 | `flow_nodes/网络节点库` | 本地安装镜像，独立更新，不是编辑区；存在目录不表示下载服务已上线 |
| 用户库 | `flow_nodes/flows/third_party_nodes` | 普通用户和 Agent 自建、改造 V3 节点的默认位置，也兼容历史包 |

分类目录深度可以不同。含 node_info.json 的目录是包根，节点下不得嵌套节点。V3 单节点引用为 `thirdparty://节点ID/节点ID`。跨来源 ID 必须唯一，冲突时列出来源，不按搜索顺序覆盖。需要定制标准或网络节点时，复制完整包到用户库并分配新 ID，同步清单及引用，不覆盖原包。

**最小示例：写入文本。** 在节点库搜索 `pyccd.v3.write_text`，查看“写入文本”的封面与说明。对应目录为 `flow_nodes/标准节点V3/入门/写入文本`。在空白测试流程开始和结束之间插入该节点，编辑实例参数“文本”为“本轮验证42”，应用后运行。读本轮上下文 `data.V3示例`，应精确等于“本轮验证42”。它不产生图像，不能以有无结果图判断。改成另一段文字再跑可排除旧值。找不到时先检查当前实例的来源目录、ID 冲突和配图。

标准 V3 和网络库缺少有效配图不加载。历史用户包缺图可能仍能运行，不代表符合新包交付或发布要求。

## 配图工具入口

以下命令中的 `$wb` 是工作台薄 CLI 路径（例如 `$env:PYCCD_WORKBENCH_CLI`），不是流程图 CLI。也可使用工作台 stdio 工具 wb_preview。只在自己的用户包或测试副本执行写操作，标准示例只读。

## V3 随包配图

八个代码和配置文件之外，**每个 V3 节点还必须有随包封面**。默认放在 `preview/cover.png`。工作台脚手架的初始封面是示意图，改完节点后检查是否仍准确。优先用真实效果图，推荐另附真实参数页 `preview/ui.png`，结构图 `preview/diagram.png` 可选。示意图不能标成实测。公开配图使用合成或脱敏数据，检查窗口标题、路径和客户信息。

在 node_info.json 原有字段上合并（不要覆盖其他扩展键）：

```json
{"cover":"preview/cover.png","previews":[{"path":"preview/cover.png","kind":"effect","title":"亮斑检测","caption":"检测区内的目标及外接框"}]}
```

每张图登记 path、kind、title、caption，封面也在清单内。kind 仅用 effect、ui、diagram、compare、other。图片、标题和说明不用 Emoji。仅用包内相对路径，不用外链、绝对路径、上级跳转或符号链接。允许 PNG、JPG、JPEG、WebP；默认等比缩至长边不超过 1600 px，单图超过 5 MB 会告警，交付前压缩。

工作台运行并确认当前节点后，示例（标题和说明按实际内容填写）：

```powershell
& $wb preview --action capture --target preview --filename cover.png --kind effect --title "亮斑检测" --caption "检测区与目标框" --set-cover
& $wb preview --action capture --target window --filename ui.png --kind ui --title "参数界面" --caption "输入绑定、筛选范围与局部预览"
& $wb preview --action list
```

仅代码模式不要启动工作台或截图。将 $nodeDir 指向节点目录，离线生成封面：

```powershell
& $wb preview --offline --node-dir $nodeDir --action generate_diagram --filename cover.png --set-cover
& $wb preview --offline --node-dir $nodeDir --action list
```

导入实际效果或 UI 图、切换封面并核验导出的完整目录（先将变量设为实际路径）：

```powershell
& $wb preview --offline --node-dir $nodeDir --action import --src $effect --filename effect.png --kind effect --title "检测效果" --caption "目标框叠加"
& $wb preview --offline --node-dir $nodeDir --action set_cover --rel-path preview/effect.png
# 复制或解压整个包后检查副本，而非源目录
& $wb preview --offline --node-dir $exportDir --action list
```

核对副本的 cover 指向预期图片、previews 各项可解码、尺寸与大小合理。导出包须包含 preview 目录。只有 UI 图时按 ui 登记，不标为 effect。

也可 import（--src 本地图片）、set_cover 或 remove（--rel-path 包内路径，移除后须仍有封面）。stdio 的 wb_preview 传 node_dir 可离线执行非 capture 动作。无专用工具时用自己的文件工具生成或复制合规图片并登记，不伪造截图。交付前打开实际文件，检查封面、清单、内容一致且复制后仍可读；缺封面不能报完整交付。
