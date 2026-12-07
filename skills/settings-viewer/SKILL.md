---
id: settings-viewer
domain: software
title: 软件设置：显示器的参数与生效条件
description: 说明显示器中独立显示器、嵌入、显示进程等设置的用途、限制和定位方法。
keywords: ["显示器","viewer","独立显示器","嵌入","显示进程"]
severity: info
updated: "2026-12-07"
alert: ""
---

# 主页 → 软件设置 → 显示器

**独立进程化**仅控制算法自有的独立结果显示器。默认关闭；启用后在需要显示或嵌入时按需启动独立显示进程，保存后重启生效。不是每个算法独立运行，也不决定是否存图。

定位：`pyccd app page open --host HOST --key settings --section viewer`。默认值不是现场值。控件定位与权限见 software-settings-guide。
