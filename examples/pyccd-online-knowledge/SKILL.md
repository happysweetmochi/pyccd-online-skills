---
name: pyccd-online-knowledge
description: 通过远程只读 MCP 查找 PyCCD 软件和算法知识；MCP 可以免密连接，以前带钥匙的签名客户端仍可用。用于需要在线文档正文时。
---

# 查询在线知识

每次收到一键接入提示或明确要求重新接入时，重新获取[统一接入规范](https://raw.githubusercontent.com/happysweetmochi/pyccd-online-skills/main/docs/AGENT-ONBOARDING.md)，按规范更新并重新加载说明，重连后实际检索并读正文。已接入也不跳过。日常仅在需要软件或算法说明时查，不反复安装。现场状态以本机 CLI 为准。

知识库 MCP 端点 https://qianfan.43-164-130-42.sslip.io/mcp 可以免密连接：不需要钥匙，也不需要签名，直接连接即可列出、搜索和读取。以前带知识库钥匙的访问仍然可用；继续用带钥匙方式时保留原独立凭据。只有 MCP 免密，HTTP /skills 接口仍要知识库钥匙和签名。

免密原生 MCP、带钥匙的原生 MCP 或签名客户端任选一种。已知 ID 直接 skill_read，否则 skill_search 后读命中正文。只在需要目录时 skill_list。不绑定版本或快照。下面的脚本是以前带钥匙的签名客户端，仍要求已有知识库凭据；免密连接不需要运行它。从本目录调用：

    node scripts/knowledge_mcp_client.mjs search --q 软件设置 --limit 3
    node scripts/knowledge_mcp_client.mjs read --skill-id software-settings-guide
    node scripts/knowledge_mcp_client.mjs list --limit 10

按需用 --cursor 或 --offset 续页。零命中换关键词。不要重复领钥或回显凭据。
