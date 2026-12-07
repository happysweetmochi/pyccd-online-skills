---
id: generic-materials
domain: software
title: 通用资料包：多文件、原包转发和目录异步上传
description: 按文件或整个目录分享日志、配置和截图，区分页面 CLI 与主程序功能管道。
keywords: ["资料包","ZIP","日志","目录上传","上传目录资料包","查询目录资料包任务","materials","generic_zip","not_algorithm","消息未确认"]
severity: info
updated: "2026-12-07"
alert: ""
---

# 通用资料包：多文件、原包转发和目录异步上传

## 只发选定文件

在支持通用资料的现场包上传界面选择文件。或让 Agent 绑定调试页调用已有 CLI。此模式不读画布，不要求原图。提交前列出实际文件、标题、问题、截图、厂区机台和分享范围，经明确授权后上传。排除密钥和无关生产资料。

    pyccd call flow_case_online_upload case.online.upload --session SID --request-id UNIQUE_ID -f materials.json

    {"title":"定位异常","materials":["D:/验收/运行日志.txt","D:/验收/配置.json"],"description":"换型后偏移","screenshots":[{"path":"D:/验收/结果.png","caption":"偏移位置"}],"confirmed":true}

标题必填。materials 是页面机器上的绝对文件路径，不接受目录、通配符或同名文件。不要同时传 expected_graph_revision；那是上传当前流程的模式，见 online-field-cases。

普通文件按文件名打成 ZIP；只选一个现成 ZIP 或有效 .pyccdcase 时保留原字节。说明截图是详情附件，不塞进压缩包。以实际 package_kind 为准。generic_zip 只下载，open 返回 not_algorithm 属正常行为，不靠改扩展名导入，不自动解压或执行。成功保存 case_id 和 page_url。notification.ok 仅表示消息提交，不保证送达，通知失败不要重传。

## 确实要分享整个目录

使用支持此功能的正式主程序功能管道，不是流程节点，也不是把目录传给 materials。无需页面 SID 或图版本。先核对全部子目录。目录名作标题，递归生成普通 ZIP。使用宿主可读的绝对目录，不选磁盘根、含系统临时目录的上级、链接或重解析点。

    funcs.上传目录资料包({"文件夹路径":"D:/现场资料/故障001","说明":"定位偏移"})
    funcs.查询目录资料包任务({"任务号":"替换成提交返回的任务号"})

“已受理”不是上传成功。保存任务号，只查询直到完成或失败。“上传成功、消息未确认”按单号分享。未受理检查身份、组件和队列。当前实现单线程，运行加排队最多 8 项，本次启动保留最近 256 个终态，重启后不保证可查。任务号用于本机查询，case_id 才是对方下载搜索的单号。
