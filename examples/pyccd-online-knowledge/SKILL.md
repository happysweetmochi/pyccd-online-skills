---
name: pyccd-online-knowledge
description: 通过已签名的远程只读 MCP 查找 PyCCD 软件和算法知识；用于需要在线文档正文时。
---

# 查询在线知识

已知条目 ID，直接调用 `skill_read`；否则先 `skill_search`，再读命中的条目。只有浏览目录才用 `skill_list`。根据真实正文回答；无命中就说明没有找到。

独立查询不传 revision，默认读取最新内容。不检查、比较或报告软件和服务的发布版本。不要为读一段文字先做全套验收。仅在一致分页或用户指定快照时带 revision；快照过期可改读最新，但不能把最新冒充指定版本。

使用远程 `https://qianfan.43-164-130-42.sslip.io/mcp`。客户端不支持逐请求签名时，可在本 Skill 目录使用附带的 Node.js 客户端，它直接请求线上服务，不启动本地 MCP：

```sh
node scripts/knowledge_mcp_client.mjs search --q "标定" --limit 3
node scripts/knowledge_mcp_client.mjs read --skill-id <命中的ID>
```

使用独立知识凭据和 QF-SIG-KS-V1 签名，每次使用新 nonce。不得改用用量池钥匙，不打印私钥。真实鉴权、协议或工具错误按原错误报告，不编造正文。
