---
id: software-settings-guide
domain: software
title: 软件设置：参数作用与生效条件
description: 按设置分区查参数含义、高亮 ID、生效范围和容易混淆的配置。
keywords: ["软件设置","OpenCV","判定保护","存图服务","零拷贝","磁盘清理","重启生效","GVL","一级变量保留数量","全局变量丢失","现场包上传地址","现场包下载地址","存图设置"]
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

## 存图和清理：按意图只推荐一个入口

新建算法、设计存图参数或给出调参建议，一律采用新版标准异步存图参数。全局调用来源、待写内存和默认编码看“软件设置 → 存图服务”；具体节点保存什么、何时保存看“检测 → 存图设置”；新配置的磁盘容量管理看“软件设置 → 磁盘清理”主面板。旧版异步存图仅少数存量功能使用，不作为新方案或备用推荐。只有明确维护旧功能时才解释旧目录配额，不要求两边同时配置。

| 用户问法 | 当前入口 | 操作范围 |
|---|---|---|
| “存图管理在哪？管道能存，调试不存，待写内存怎么调？” | 软件设置 → 存图服务（settings / image-save） | 调用来源开关和队列缓冲。旧“文件 → 存图管理”、save-manager 只是兼容别名。 |
| “老异步目录配额、每目录删除量、容量检查间隔在哪？” | 软件设置 → 磁盘清理 → 异步存图目录容量 | 在子窗单独“保存并应用”。存图服务也可跳转，不是另一份配置。 |
| “硬盘监控自动启动、扫描间隔、立即清理在哪？” | 软件设置 → 磁盘清理（settings / disk-cleanup）主面板 | 常规清理，不进入异步容量子窗。立即清理会实际删除文件。 |
| “只改一个节点的 NG 存图、格式、缩放或目录？” | 检测 → 存图设置（save-settings） | 按算法和节点调整业务策略。统一设置不改目录、图像来源或服务开关。 |

只说“容量”时先区分待写内存和磁盘占用。只说“目录清理”时确认是老异步配额还是常规监控。两套后台清理仍独立，不迁移、不互相代替。只想查积压或失败原因时看后台监控或日志，不改配置。

PLC 权限跟随映射统一指向软件设置 → 软件参数 → PLC 权限跟随设置。用户菜单是同一编辑器的快捷入口，plc-permissions 仅为兼容别名。没有软件设置权限时按当前可用菜单指路。专用控件优先，高级设置只用于未适配字段。页面归并没有增加写权限。

## 查找和带用户定位

先回答影响哪个入口、不影响什么、何时生效。只问原理时不必操作窗口。需要定位时：

    pyccd hosts
    pyccd app page catalog --host HOST
    pyccd app settings search --host HOST --keyword 机台号
    pyccd app settings highlight --host HOST --id ID
    pyccd app page open --host HOST --key settings --section machine

选对主程序 HOST，无需调试页。搜索和高亮需要 software.configure。搜索返回 items 的 id、section、label，不含当前值。仅用本次唯一匹配的 id 替换 ID；重名先消歧。没有匹配不代表没有设置，按实际目录打开分区并指出控件名。高亮和打开分区二选一。

## 读取本机设置实际值

优先直接读主程序，不必打开设置窗口或截图。需要 software.configure。先用 pyccd hosts 选择 HOST。以下命令任选一种：

    pyccd app settings read --host HOST --ids save.pipeline,performance.opencv
    pyccd app settings read --host HOST --section 存图服务
    pyccd app settings read --host HOST --section image-memory --target "算法名称"
    pyccd app settings read --host HOST --ids disk.directory,disk.capacity --target "#2"

ids（最多 64 个）和 section 二选一。不知道 ID 就按分区读，中文标题或英文标识均可。读取 ID 不保证能高亮。target 对动态行按完整名称匹配，目录也可用完整路径或从 1 开始的行号；静态项不按目标过滤。同名列出全部，不擅自选第一行。默认每页 100，next_offset 非空时沿用原条件加 --offset 续读，检查 uncovered 和 coverage。

按问题读 items[].sources，保留单位和目标：
- “保存了多少”看 committed（主窗已提交，非重新读磁盘）。
- “现在实际用多少”看 runtime。没有独立证据就说无法确认，不能拿其他来源替代。
- “正在编辑什么”看 draft（可见表单）；“出厂默认多少”看 default。
- 仅 status=available 时引用 value。false、0、空字符串也是值。session_only 表示仅本次运行；pending_restart 为 null 不代表无需重启。

例：OpenCV 已提交 8、运行 4、草稿 12，且 pending_restart=true，应答“当前用 4，已提交 8 待重启，12 仍是草稿”。

仅覆盖已登记字段，不读取凭据、实时 PLC 或任意高级树。旧宿主不支持时先确认版本并重启；截图最多证明可见表单值，不能证明运行值。禁止绕过权限。不代提交、关闭保护或执行清理。
