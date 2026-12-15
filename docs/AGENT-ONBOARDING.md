# PyCCD 在线知识库接入规范

每次收到一键接入提示或明确要求重新接入时，必须重新获取本规范，更新当前客户端使用的说明和接口，重新连接并完成一次检索和正文验收。即使已经接入、同版本或上次能查询，也不能跳过。原位更新，不重复注册服务或领取钥匙，保留其他配置。日常查询不反复安装或验收。

知识库提供软件功能和算法说明，不替代本机状态。操作方法看本地 Skill，实际参数和能力看本机 CLI。

## 选择一种方式即可

唯一线上 MCP 端点：https://qianfan.43-164-130-42.sslip.io/mcp（Streamable HTTP，只读）。

- 原生方式：客户端支持每次请求动态签名时，按本规范更新端点和签名配置，重连并刷新工具定义。签名和领钥实现参考下方客户端。不是只填 URL 和静态请求头。
- 签名客户端方式：更新并重新加载下方 Skill 与脚本，或按最新接口同步等效实现，重新建立会话。无需原生工具注册、本地 MCP、stdio 或代理。此方式完全受支持，不属于降级或缺口。

两者只用独立知识钥匙。首次领钥使用 QF-ENROLL-KS-V1，查询使用 QF-SIG-KS-V1，每次请求新 nonce。不要使用用量池钥匙。凭据保存在仓库外，仅当前用户可读，不回显、不进日志或 Git。不要将知识凭据发送到本机 PyCCD 调试端点。

## 签名客户端安装与更新

从 main 获取[整个 pyccd-online-knowledge 目录](https://github.com/happysweetmochi/pyccd-online-skills/tree/main/examples/pyccd-online-knowledge)，将 SKILL.md 和 scripts 一起同步到客户端实际加载的 Skill 目录。检查工作区与全局同名副本，重新加载并重读生效说明。使用支持 fetch 的 Node.js，无需额外依赖。在该目录执行：

    node scripts/knowledge_mcp_client.mjs verify

已有凭据可用 --key 指定文件，或设置 PYCCD_KNOWLEDGE_KEY_PATH。脚本默认使用用户目录 .pyccd/knowledge/credentials.json，并兼容已有安装路径。不同客户端请各自配置凭据路径。仅确认本客户端首次接入、没有可复用凭据时执行：

    node scripts/knowledge_mcp_client.mjs enroll --name 客户端英文名
    node scripts/knowledge_mcp_client.mjs verify

名称可省，也可通过 PYCCD_KNOWLEDGE_AGENT 指定。凭据损坏、权限不足或鉴权失败应报告实际错误，不覆盖、不自动重新注册。限流等待后重试。

## 每次接入验收

用 skill_search 搜真实主题，再用命中 ID 调 skill_read，确认得到非空正文。配套 verify 已完成这两步，可用 --q 更换主题。保留后续会话能发现的入口和无密钥示例。报告方式、条目标题和正文要点。仅工具列表、旧查询结果、领取凭据或临时脚本不足以证明接入成功。无法热加载时标明“待新会话复验”，新会话加载后再实查。无需同时验证两种方式。

## 日常使用

- 已知 ID 直接 skill_read；否则先 skill_search。只在浏览目录或排查搜索无命中时用 skill_list。零命中先换关键词，不等于知识库为空。
- 每次独立查询直接读线上最新内容，不指定或保存 revision，不按软件版本筛选，不检查服务发布版本、工具顺序或数量。不把本地仓库副本当成线上正文。
- 分页只在本次查询内沿用游标。游标失效或续读期间内容更新时从头查，不拼接不同内容。正文截断时按 next_offset 续读需要的部分。
- 不在每次操作前验收或预加载知识。实际软件缺少某能力时说明差异。知识查询失败不妨碍独立的本机操作。
