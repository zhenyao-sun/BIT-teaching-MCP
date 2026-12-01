# BIT-teaching-MCP

北理工教学工具的本地 MCP 导航目录。Codex 可以按关键词找到组件，获取安装入口、接入步骤、代表工具和验收状态。安装、登录和业务调用由各组件分别处理。导航目录本身只需要 Node.js 和 Codex。

## 接入 Codex

在 macOS 上准备 Node.js 22 或更新版本，然后运行以下命令。

```sh
git clone https://github.com/zhenyao-sun/BIT-teaching-MCP.git
cd BIT-teaching-MCP
npm ci
codex mcp add bit-teaching -- "$(command -v node)" "$PWD/src/main.js"
```

在新的 Codex 对话中调用 `bit_teaching_list_routes` 确认接入。也可在 Codex 的 MCP 设置里添加 STDIO 服务，把 Node 的绝对路径填入命令，把 `src/main.js` 的绝对路径填入参数。终端里的 `codex` 无法读取现有配置时，可将命令中的 `codex` 换成 ChatGPT 桌面安装包内的 `/Applications/ChatGPT.app/Contents/Resources/codex-cli/bin/codex`。

## 查找工具

| 目录工具 | 用法 |
| --- | --- |
| `bit_teaching_list_routes` | 传入可选的 `query`。空查询列出全部登记项。可以搜索整句中的已登记关键词，也可用空格分隔关键词。多个条目匹配时全部返回。无匹配时，条目列表为空。 |
| `bit_teaching_get_route` | 传入条目的 `id` 查看详情。编号未知时返回 `ROUTE_NOT_FOUND`。 |

| 想查什么 | 条目编号 | 可继续使用的工具 | 获取入口 |
| --- | --- | --- | --- |
| 作业 | `lexuemcp` | `lexue_list_assignments`、`lexue_list_courses` | [lexueMCP](https://github.com/zhenyao-sun/lexueMCP) |
| 监考安排 | `jxzxehallmcp` | `jxzx_read_service`，参数 `app` 为 `invigilation` | [jxzxehallMCP](https://github.com/zhenyao-sun/jxzxehallMCP) |
| 钉钉群消息 | `dws` | `dws chat +chat-messages --help` 查看参数 | [钉钉官方 CLI](https://github.com/DingTalk-Real-AI/dingtalk-workspace-cli) |

找到条目后，按详情里的说明分别注册上游 MCP，或按钉钉官方说明安装并登录 `dws`。后续业务能力以组件文档和当前账号权限为准。

## 登记新入口

在 [`routes.json`](routes.json) 数组中加入一个对象。`kind` 可选 `mcp`、`cli` 或 `skill`，`id` 使用唯一的稳定编号。`links.acquire` 填 HTTPS 获取地址，`links.docs` 和 `links.evidence` 可补充使用说明和验收依据。skill 条目的 `dependsOn` 填写已登记的组件编号，由 Codex 按对应 skill 执行流程。以下是结构示例，`example.invalid` 用来标记演示地址。

```json
{
  "id": "example-workflow",
  "kind": "skill",
  "name": "演示通知流程",
  "summary": "先查监考安排，再准备通知草稿。",
  "keywords": ["监考通知"],
  "links": { "acquire": "https://example.invalid/teaching-workflow" },
  "setup": ["按实际 skill 的说明接入。"],
  "examples": [{ "name": "查监考", "description": "读取即将到来的监考安排。" }],
  "status": "配置示例",
  "dependsOn": ["jxzxehallmcp", "dws"]
}
```

修改目录后重启 MCP 服务并运行 `npm test`。测试通过本地 STDIO 验证工具发现和查询，用模拟条目检查登记格式。

## 许可证

源码以 [MIT 许可证](LICENSE) 公开。
