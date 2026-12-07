---
id: software-settings-guide
domain: software
title: 软件设置：参数作用与生效条件
description: 按设置分区查参数含义、高亮 ID、生效范围和容易混淆的配置。
keywords: ["软件设置","OpenCV","判定保护","存图服务","零拷贝","磁盘清理","重启生效","GVL","一级变量保留数量","全局变量丢失","现场包上传地址","现场包下载地址"]
severity: info
updated: "2026-12-07"
alert: ""
---

# 软件设置：参数作用与生效条件

主页软件设置与流程节点参数不同。下表最后一列是在线 skill_read 的条目 ID，按问题只读对应分区。旧版可能没有部分设置。不要把程序默认值、未保存草稿和运行中实际值混为一谈。

| 分区 | CLI section | 常见问题 | 知识 ID |
|---|---|---|---|
| 性能与内存 | performance | OpenCV GC 最大内存 GVL 变量丢失 调试与生产 | settings-performance |
| 机台信息 | machine | 机台号 厂区 消息身份 | settings-machine |
| 算法进程化 | algorithm-process | 独立进程 预加载 PLC | settings-algorithm-process |
| 判定保护 | judgement-protection | 绝对值保护 sea 方向距离 | settings-judgement-protection |
| 软件参数 | software-parameters | 统一规格参数入口 PLC权限跟随 等级码 人员姓名 | settings-software-parameters |
| 显示器 | viewer | 独立显示器 嵌入 显示进程 | settings-viewer |
| 存图服务 | image-save | 不存图 异步保存 队列内存 JPEG PNG CSV Agent调试 | settings-image-save |
| 磁盘清理 | disk-cleanup | 目录容量 自动清理 扫描间隔 立即清理 | settings-disk-cleanup |
| 日志 | logging | 管道日志 耗时 完整输入 完整输出 | settings-logging |
| 网络与下载 | network | 服务地址 现场包 绿胶 下载目录 | settings-network |
| 图像内存处理 | image-memory | 零拷贝 红蓝颠倒 RGB BGR 共享内存 | settings-image-memory |
| 高级设置 | advanced | 维护数据同步 数据上报 上传地址 pyads cip | settings-advanced |

## 查找和带用户定位

先回答影响哪个入口、不影响什么、何时生效。只问原理时不必操作窗口。需要定位时：

    pyccd hosts
    pyccd app page catalog --host HOST
    pyccd app settings search --host HOST --keyword 机台号
    pyccd app settings highlight --host HOST --id ID
    pyccd app page open --host HOST --key settings --section machine

选对主程序 HOST，无需调试页。搜索和高亮需要 software.configure。搜索返回 items 的 id、section、label，不含当前值。仅用本次唯一匹配的 id 替换 ID；重名先消歧。没有匹配不代表没有设置，按实际目录打开分区并指出控件名。高亮和打开分区二选一。

用户问本机数值时，可用现有页面截图查看目标控件，仅读取可见内容，说明是否可能是草稿；无法确认就说明未知。不要据此自动提交设置、关闭保护、点击立即清理或直接改配置文件。
