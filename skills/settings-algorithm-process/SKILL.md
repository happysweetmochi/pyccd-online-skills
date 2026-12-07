---
id: settings-algorithm-process
domain: software
title: 软件设置：算法进程化的参数与生效条件
description: 说明算法进程化中独立进程、预加载、PLC等设置的用途、限制和定位方法。
keywords: ["算法进程化","algorithm-process","独立进程","预加载","PLC"]
severity: info
updated: "2026-12-07"
alert: ""
---

# 主页 → 软件设置 → 算法进程化

**每个算法的勾选项**独立保存，默认不勾选。勾选表示该算法的**正式执行**改用独立进程，保存后重启，启动时预加载；未勾选仍在主进程。PLC 仍由主进程统一调度。不是开启调试沙盒，也不是让结果显示窗口独立。搜索框只筛选列表。

定位：`pyccd app page open --host HOST --key settings --section algorithm-process`。默认值不是现场值。控件定位与权限见 software-settings-guide。
