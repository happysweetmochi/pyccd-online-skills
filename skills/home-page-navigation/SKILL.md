---
id: home-page-navigation
domain: software
title: 主页导航与现场问题分流
description: 区分可直接导航的窗口与人工入口，查询监控、日志和图片列表，判断存图与判定问题应去哪里排查。
keywords: ["主页","机台号","高亮","导航","维护数据同步","日志","调试不存图"]
severity: info
updated: "2026-11-29"
alert: ""
---

# 主页导航与现场问题分流

适用于 PyCCD 运行检测的主窗口。页面可见性受插件、算法类型、权限、源码或 EXE 版本及开发模式影响，以当前实例实际登记为准。

## 先决定 Agent 能做到哪一步

| 用户意图 | Agent 可以做 | 不要做 |
|---|---|---|
| 打开主页、软件设置、后台监控、日志 | 先 `pyccd hosts` 选对宿主，再 `pyccd app page catalog --host HOST`。当前四个 key：`main`、`settings`、`monitor`、`logs`。例如 `pyccd app page open --host HOST --key settings --section machine` | 不把某个调试页的 session_id 当 HOST；不要把本文的中文页名拼成新 key |
| 指给人看设置项 | `pyccd app settings search --host HOST --keyword 机台号`，取返回 ID，再 `pyccd app settings highlight --host HOST --id machine.number`。会打开设置、切分区、滚动并框选约 5 秒 | 搜索返回标识和标签，不是当前值；没有写设置或代按保存的接口。未登记控件只给人工路径 |
| 查后台、日志、修改记录 | `pyccd app monitor query --host HOST` 先列行，按返回的精确名称用 `--name` 查询；`logs query`、`changes query` 可直接查，不必先打开窗口 | 查询不是启动服务、清日志或导出全量档案；分页按 next_offset 继续 |
| 查图片、选图片 | `pyccd app files query --host HOST` 查**当前列表**；用其中完整路径 `pyccd app files select --host HOST --path 路径`，再查选中项 | 不是递归扫硬盘，也不是开始检测。主页执行忙时不要替用户停止 |
| 找到已经打开的窗口 | 导航页用 `app page list/focus/close` 和真实 page_id；已登记的窗口另可走原有宿主 UI 枚举/置前协议 | 枚举/置前不是创建任意菜单页面。除四个 key 外，下文给的是**人工入口**，除非另外有专用协议。不要说“已打开” |

可直接定位的 section 只有 `settings/machine`、`monitor/maintenance-sync`。软件设置另需 software.configure；收到 waiting_for_user 请用户处理模态框或未保存修改，busy 不抢占生产，unsupported 不模拟点击。关闭导航页不能退出主程序。

## 现场问题怎么分流

- **“调试有图，生产没存图”**：先分清是管道还是主页连续执行 → 查相应来源开关 → 检查该节点的 OK/NG 策略、目录与图像来源 → 查后台队列和拒绝数。不要先让客户加内存。
- **“今天有多少 NG，为什么这张判 NG？”**：批次运行数量看执行汇总；历史图看 NG 回放；规格原因找算法对应判定节点和该次结果。不要把日志条数算成产量。
- **“在哪里改地址？”**：问清是维护上传、版本更新还是 PLC。三者分别去维护数据同步、网络与下载、通讯工具，互不替代。
- **“我改了为什么没变？”**：先确认是编辑了草稿、保存了正式算法，还是改了重启生效设置；再核对当前算法、工位与调用来源。不要先要求回滚快照。
- **“帮我调高线程/改 NG 门限/清理硬盘”**：解释作用和影响；能高亮就高亮，不能就给人工入口。即使可打开窗口，也不代改生产设置、不执行清理。
