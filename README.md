# BIT-teaching-MCP

北理工教学工具导航。把仓库链接发给 Codex，就可以查看乐学、教学大厅和钉钉的工具入口。

项目需求见 [用户需求](docs/REQUIREMENTS.md)。

## 把这个链接发给 Codex

在能访问 GitHub 的 Codex 对话里，直接发送这一行即可开始查看目录。

```text
https://github.com/zhenyao-sun/BIT-teaching-MCP
```

### Codex 如何读取目录

1. 把这个仓库当作教学工具导航入口，直接读取公开的 [routes.json](https://raw.githubusercontent.com/zhenyao-sun/BIT-teaching-MCP/main/routes.json)。其中列有各组件的用途、获取地址、接入步骤、代表工具和验收状态。
2. 用户只发链接时，简短介绍当前三个入口及适用任务，并请用户告诉你想做什么。用户同时给出任务时，按目录匹配合适的入口，给出对应的获取方式或使用已接入的组件完成该请求。
3. 浏览目录时直接读取公开文件即可。开始实际查询或操作时，按所选组件的说明完成所需接入和登录。

## 接入 Codex

如果希望把目录查询固定为本地 MCP 工具，可以在 macOS 上使用 Node.js 22 或更新版本，按以下方式接入。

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

### 把钉钉群里的 PDF 讲义同步到乐学

1. 用 `dws chat +chat-search` 和 `lexue_list_courses` 核对来源群及目标课程。有跨学期同名课程时，结合学期、群名称和课程代码确定对应班次。
2. 用 `dws chat +search-msg` 按会话、发送人、文件类型和所需时间段查询。核对分页及会话、发送人范围后，按资源编号用 `dws chat +messages-resource-download` 下载属于本次任务的 PDF。
3. 用 `lexue_list_courseware` 查已有标题。遇到同名文件时，先用 `lexue_get_activity` 核对，再决定是否上传。用 `lexue_upload_courseware` 保存新增的参考资料，逐份检查保存状态及附件。需要向学生发布时，按用户明确要求选择发布。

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
