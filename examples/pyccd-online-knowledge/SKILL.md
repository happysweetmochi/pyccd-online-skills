---
name: pyccd-online-knowledge
description: 通过已签名的远程只读 MCP 查找 PyCCD 软件和算法知识；用于需要在线文档正文时。
---

# 查询在线知识

在线知识库有两种等效接入方式：支持逐请求动态签名时可原生注册远程 MCP；仅支持静态请求头时，直接使用仓库 examples/pyccd-online-knowledge 附带的签名客户端，或复用已验证的 Python 等签名脚本。两者都直接调用同一远程 MCP，不另起本地服务或代理。不要重复领钥。将调用入口和不含凭据的示例写入客户端可发现的 Skill，确保新会话可以复用。首次验收不传 revision，实测 skill_search 并用命中的 ID 调 skill_read，报告条目标题和正文要点。成功即通过，注明“原生接入”或“签名客户端接入”；后者不要求工具出现在原生列表，不算缺口，也不声称已原生注册。仅列工具、领钥或一次性脚本不算完成。日常仅按需查知识，不作为软件操作前置步骤。

已知条目 ID，直接调用 `skill_read`；否则先 `skill_search`，再读命中的条目。只有浏览目录才用 `skill_list`。根据真实正文回答；无命中就说明没有找到。

每次列举、搜索和读取都省略 revision，从服务端读取当前已发布内容。不将返回的 revision 写入配置或带入下一次请求；也不按软件版本选择知识。分页游标仅用于本次续页，重新查询须从第一页开始。不要为读一段文字先做全套验收。

使用远程 `https://qianfan.43-164-130-42.sslip.io/mcp`。客户端不支持逐请求签名时，可在本 Skill 目录使用附带的 Node.js 客户端，它直接请求线上服务，不启动本地 MCP：

```sh
node scripts/knowledge_mcp_client.mjs search --q "标定" --limit 3
node scripts/knowledge_mcp_client.mjs read --skill-id <命中的ID>
```

使用独立知识凭据和 QF-SIG-KS-V1 签名，每次使用新 nonce。不得改用用量池钥匙，不打印私钥。真实鉴权、协议或工具错误按原错误报告，不编造正文。
