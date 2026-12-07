---
id: settings-machine
domain: software
title: 软件设置：机台信息的参数与生效条件
description: 说明机台信息中机台号、厂区、消息身份等设置的用途、限制和定位方法。
keywords: ["机台信息","machine","机台号","厂区","消息身份"]
severity: info
updated: "2026-12-07"
alert: ""
---

# 主页 → 软件设置 → 机台信息

| 页面字段 | 用途、范围及生效条件 |
|---|---|
| 机台号 | 本机的文本标识，保留前导零，可用中文；不是数字序号，也不是 PLC 地址。用于版本登记、维护数据、现场包及消息身份。消息客户端建立连接时读取，不要承诺已有连接会在保存瞬间改名。 |
| 厂区说明 | 与机台号共同标识设备；同编号跨厂不能只报机台号。源码版消息测试也要求两项都填写。不是当前人员、工位名或上传地址。 |

定位：`pyccd app page open --host HOST --key settings --section machine`。默认值不是现场值。控件定位与权限见 software-settings-guide。
