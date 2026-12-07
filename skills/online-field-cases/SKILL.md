---
id: online-field-cases
domain: software
title: 现场包：分享流程图和原图、按单号下载与打开
description: 从调试页复现另一台机器的问题，区分本地导入、在线登记、只下载和通知失败。
keywords: ["现场包","流程图","原图","上传","下载","消息中心","单号","pyccdcase","case.online.open","恢复登记"]
severity: info
updated: "2026-12-07"
alert: ""
---

# 现场包：分享流程图和原图、按单号下载与打开

## 选入口

- 不联网交接：调试页“打包原图+流程图”，对方用“导入原图+流程图”。本地临时导入不等于在线登记。
- 需要对方复现：选择“上传流程图+原图”。核对当前草稿（可能尚未保存）、自依赖、原图、标题、问题、截图、厂区和机台号。确认可以公开分享再上传。只发日志或文件见 generic-materials。
- 接收方选择“下载流程图+原图”，优先搜单号。重名时按厂区、机台、时间区分。消息中心发的是定位信息，不是附件。上传已有单号但通知未确认，直接转发单号，不重复上传。

## 下载和上传不是同一个地址

支持双地址的版本在软件设置中分别填写下载和上传的根地址。搜索、详情、网页和下载走下载站；上传走独立站，需内网或 VPN。公网默认只读。修改仅本次主程序运行有效，重启恢复默认。新任务重新取配置。能下载不能上传时检查上传网络、厂区机台身份和证书，不关闭证书验证，不改向公网。刚上传搜不到先核对下载站和同步进度。

## Agent 操作

使用现有 PyCCD CLI，不另起服务。先选择调试页，检查页面能力。命令格式：

    pyccd call flow_case_online_detail case.online.detail --session SID --request-id UNIQUE_ID -f params.json

下列动作同步替换工具名尾部和方法尾部。文件是 UTF-8 JSON。刷新查询用新请求号。

1. search 传 q、page（可省）；detail 传 case_id。取 files 中 role=package 的 SHA-256，不用截图摘要。generic_zip 只下载；旧站缺类型仍需内容校验。
2. download 传 case_id，可带 sha256。path 在页面机器临时目录。仅需文件到此停止。
3. open 会登记独立持久算法。确认用户要打开这一笔后传 case_id、sha256、confirmed=true，不必预下载。can_import_algorithm 表示类型允许，不保证有宿主权限。no_host 不改用覆盖。case_changed 重新核对包。
4. 仅在 state=opened 后按 data.page_id 重新列页、握手并读取新图。外层 session_id 可能仍是来源页。新页暂不可见只重查，不重复登记、不自动运行。
5. upload 流程模式传当前 expected_graph_revision、confirmed=true，可附 title、description、screenshots。版本冲突重新核对草稿，不传 materials。

pending、超时或结果不明，用原 SID、请求号和原参数查回执。回执过期先核对登记。case_recovery_required 保留 algorithm_id、recovery_path，在原下载窗口恢复未完成登记，选择对应 request.json。
