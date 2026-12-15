---
name: pyccd-online-knowledge
description: 通过已签名的远程只读 MCP 查找 PyCCD 软件和算法知识；用于需要在线文档正文时。
---

# 查询在线知识

每次收到一键接入提示或明确要求重新接入时，重新获取[统一接入规范](https://raw.githubusercontent.com/happysweetmochi/pyccd-online-skills/main/docs/AGENT-ONBOARDING.md)，更新并重新加载所选客户端和说明，重连后实际检索并读正文。已接入也不跳过，保留原独立凭据。日常仅在需要软件或算法说明时查，不反复安装。现场状态以本机 CLI 为准。

原生工具或签名客户端任选一种。已知 ID 直接 skill_read，否则 skill_search 后读命中正文。只在需要目录时 skill_list。不绑定版本或快照。脚本从本目录调用：

    node scripts/knowledge_mcp_client.mjs search --q 软件设置 --limit 3
    node scripts/knowledge_mcp_client.mjs read --skill-id software-settings-guide
    node scripts/knowledge_mcp_client.mjs list --limit 10

按需用 --cursor 或 --offset 续页。零命中换关键词。不要重复领钥或回显凭据。
