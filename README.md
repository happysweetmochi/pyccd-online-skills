# PyCCD 在线知识库

[接入规范](docs/AGENT-ONBOARDING.md)是唯一的接入与验收依据。知识库 MCP（https://qianfan.43-164-130-42.sslip.io/mcp）可以免密连接，不需要钥匙和签名；以前带知识库钥匙的 MCP 访问仍然可用。只有 MCP 免密，HTTP `/skills` 接口仍要知识库钥匙和签名。以前带钥匙的[查询 Skill 和签名客户端](examples/pyccd-online-knowledge/)继续保留，可选使用。

业务知识位于 skills/，通过 Git 维护，由服务端校验发布。远程查询只读。Git 提交成功不代表服务已经发布，确认上线请直接检索并读取新正文。
