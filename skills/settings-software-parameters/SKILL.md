---
id: settings-software-parameters
domain: software
title: 软件设置：软件参数的参数与生效条件
description: 说明软件参数中统一规格参数入口、PLC权限跟随、等级码、人员姓名等设置的用途、限制和定位方法。
keywords: ["软件参数","software-parameters","统一规格参数入口","PLC权限跟随","等级码","人员姓名","plc-permissions","PLC权限跟随映射"]
severity: info
updated: "2026-12-07"
alert: ""
---

# 主页 → 软件设置 → 软件参数

配置映射请进入本页 → PLC 权限跟随设置。用户菜单是同一编辑器的快捷方式，plc-permissions 仅为兼容别名。没有软件设置权限时按现场实际可用菜单指路。

| 页面字段 | 用途、范围及生效条件 |
|---|---|
| 统一规格参数入口 | 默认关：原入口可编辑检测项规格，预判定与结果判定按同步规则联动。开：只能在主页双击算法或流程图页打开的算法快捷配置修改**检测项规格**。不是锁住节点全部输入，也不改变用户权限。 |
| 等级码 · INT（GLV_Com.UseManager） | 只读，显示通讯成功写入的软件身份等级码。码与账户角色的对应关系由 PLC 权限跟随设置决定；未映射按技术员，不要把任意现场码直接解释为管理员。 |
| 人员姓名（GLV_Com.UseManagerName） | 只读，显示软件变量中的人员姓名，供人员身份与修改记录使用。与机台号、厂区说明无关。通讯读取失败不清空旧值。 |
| 根据 PLC 修改权限 | 此页显示跟随状态，修改入口是“PLC 权限跟随设置”。开启时成功写入可更新身份；通讯失败不写，不因失败降权。手动登录管理员连续 30 分钟无操作后恢复跟随。 |

“刷新变量”只重读显示值，不触发 PLC 采集，不写 PLC。

定位：`pyccd app page open --host HOST --key settings --section software-parameters`。默认值不是现场值。控件定位与权限见 software-settings-guide。
