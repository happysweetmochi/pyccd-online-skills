---
id: settings-image-memory
domain: software
title: 软件设置：图像内存处理的参数与生效条件
description: 说明图像内存处理中零拷贝、红蓝颠倒、RGB、BGR、共享内存等设置的用途、限制和定位方法。
keywords: ["图像内存处理","image-memory","零拷贝","红蓝颠倒","RGB","BGR","共享内存"]
severity: info
updated: "2026-12-07"
alert: ""
---

# 主页 → 软件设置 → 图像内存处理

| 每个算法一行 | 用途与适用范围 |
|---|---|
| 零拷贝 | 面向**管道共享内存**输入。开：使用共享内存视图；关：生成独立 BGR 图像。不是磁盘读图加速开关。 |
| RGB → BGR | 零拷贝下对三通道输入强制原地交换红蓝通道，不依据描述符自动判断；其他共享该缓冲的显示/处理方看到的也是交换后的数据。仅在上游确实为 RGB 时启用，原本是 BGR 的图启用会反色。不是单通道或四通道转换设置。 |

定位：`pyccd app page open --host HOST --key settings --section image-memory`。默认值不是现场值。控件定位与权限见 software-settings-guide。
