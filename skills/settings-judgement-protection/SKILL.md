---
id: settings-judgement-protection
domain: software
title: 软件设置：判定保护的参数与生效条件
description: 说明判定保护中绝对值保护、sea、方向距离等设置的用途、限制和定位方法。
keywords: ["判定保护","judgement-protection","绝对值保护","sea","方向距离"]
severity: info
updated: "2026-12-07"
alert: ""
---

# 主页 → 软件设置 → 判定保护

**所有检测项启用绝对值保护**默认开。仅针对旧配置的 X/Y 方向绝对值距离，不改变 A−B、B−A 或真实距离。关闭不是取消所有保护：名称含 sea（不区分大小写）的项仍受保护。用户关闭并保存须亲自输入完整确认文字；主进程保存即应用，已启动沙盒同步后下一轮生效。

定位：`pyccd app page open --host HOST --key settings --section judgement-protection`。默认值不是现场值。控件定位与权限见 software-settings-guide。
