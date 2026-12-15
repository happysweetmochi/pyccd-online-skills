# PyCCD 在线知识库接入规范

每次收到一键接入提示或明确要求重新接入时，必须重新获取本规范，更新当前客户端使用的说明和接口，重新连接并完成一次检索和正文验收。即使已经接入、同版本或上次能查询，也不能跳过。原位更新，保留其他配置。免密接入不需要注册服务或领取钥匙；继续使用以前带钥匙方式的客户端，不重复领取钥匙。日常查询不反复安装或验收。

知识库提供软件功能和算法说明，不替代本机状态。操作方法看本地 Skill，实际参数和能力看本机 CLI。

## 免密连接（推荐）

唯一线上 MCP 端点：https://qianfan.43-164-130-42.sslip.io/mcp（Streamable HTTP，只读）。

网关 1.1.22 起，这个 MCP 端点可以免密连接：不需要知识库钥匙，也不需要签名。直接把上面的 URL 配置为远程 MCP（Streamable HTTP）服务即可，不必填写 Authorization 请求头，也不必做每次请求的动态签名。连接后即可 initialize、列出工具、用 skill_list、skill_search、skill_read 检索和读取正文。

- 不带钥匙时按匿名只读访问。
- 如果客户端仍带上以前的签名头，或带了一把无效、已撤销的钥匙，网关会忽略，不会因此拒绝只读访问。
- 免密接入不需要执行 enroll，也不需要保存凭据。

## 以前带钥匙的用法仍然可用

以前带知识库钥匙的 MCP 访问继续有效，不需要改动：

- 原生方式：在 MCP 请求中带上知识库钥匙 `Authorization: Bearer <知识库钥匙>`。以前要求的每次请求动态签名在 MCP 上不再需要，带上旧签名头也会被忽略。
- 签名客户端方式：继续使用下方 pyccd-online-knowledge Skill 与脚本，或等效实现。它仍用已有知识库钥匙访问，完全受支持，不属于降级或缺口。

带钥匙时只用独立知识钥匙，不要使用用量池钥匙。凭据保存在仓库外，仅当前用户可读，不回显、不进日志或 Git。不要将知识凭据发送到本机 PyCCD 调试端点。

只有 MCP 免密。HTTP 接口 `GET /skills`、`GET /skills/search`、`GET /skills/{skill_id}` 仍要知识库钥匙和 `QF-SIG-KS-V1` 签名，首次领钥仍用 QF-ENROLL-KS-V1。模型调用、用量池、登录和管理接口的认证没有改变。

## 签名客户端安装与更新（带钥匙用法，可选）

免密连接不需要本节。只有继续使用以前带钥匙的签名客户端时才需要。

从 main 获取[整个 pyccd-online-knowledge 目录](https://github.com/happysweetmochi/pyccd-online-skills/tree/main/examples/pyccd-online-knowledge)，将 SKILL.md 和 scripts 一起同步到客户端实际加载的 Skill 目录。检查工作区与全局同名副本，重新加载并重读生效说明。使用支持 fetch 的 Node.js，无需额外依赖。这个脚本仍要求已有知识库凭据；没有凭据时请改用上面的免密连接。在该目录执行：

    node scripts/knowledge_mcp_client.mjs verify

已有凭据可用 --key 指定文件，或设置 PYCCD_KNOWLEDGE_KEY_PATH。脚本默认使用用户目录 .pyccd/knowledge/credentials.json，并兼容已有安装路径。不同客户端请各自配置凭据路径。仅确认要使用带钥匙的签名客户端、且没有可复用凭据时执行：

    node scripts/knowledge_mcp_client.mjs enroll --name 客户端英文名
    node scripts/knowledge_mcp_client.mjs verify

名称可省，也可通过 PYCCD_KNOWLEDGE_AGENT 指定。凭据损坏、权限不足或鉴权失败应报告实际错误，不覆盖、不自动重新注册。限流等待后重试。

## 每次接入验收

用 skill_search 搜真实主题，再用命中 ID 调 skill_read，确认得到非空正文。使用签名客户端时，配套 verify 已完成这两步，可用 --q 更换主题。保留后续会话能发现的入口和无密钥示例。报告方式、条目标题和正文要点。仅工具列表、旧查询结果、领取凭据或临时脚本不足以证明接入成功。无法热加载时标明“待新会话复验”，新会话加载后再实查。无需同时验证多种方式。

## 日常使用

- 已知 ID 直接 skill_read；否则先 skill_search。只在浏览目录或排查搜索无命中时用 skill_list。零命中先换关键词，不等于知识库为空。
- 每次独立查询直接读线上最新内容，不指定或保存 revision，不按软件版本筛选，不检查服务发布版本、工具顺序或数量。不把本地仓库副本当成线上正文。
- 分页只在本次查询内沿用游标。游标失效或续读期间内容更新时从头查，不拼接不同内容。正文截断时按 next_offset 续读需要的部分。
- 不在每次操作前验收或预加载知识。实际软件缺少某能力时说明差异。知识查询失败不妨碍独立的本机操作。
