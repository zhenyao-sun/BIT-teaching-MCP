import { McpServer } from '@modelcontextprotocol/server'
import { z } from 'zod/v4'
import { routeId, searchCatalog } from './catalog.js'

const annotations = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }

function result(payload, isError = false) {
  return { structuredContent: payload, content: [{ type: 'text', text: JSON.stringify(payload) }], ...(isError ? { isError } : {}) }
}

export function buildServer(catalog) {
  const server = new McpServer({ name: 'BIT-teaching-MCP', version: '0.1.0' }, {
    instructions: '从目录查找教学系统或 skill，再查看获取方式和代表工具。调用方可在对应的 MCP 或 CLI 中自行操作。',
  })

  server.registerTool('bit_teaching_list_routes', {
    title: '搜索北理工教学工具',
    description: '按教学任务或系统名称搜索目录，返回所有匹配的系统和 skill。留空时列出完整目录。',
    inputSchema: z.strictObject({ query: z.string().max(300).optional() }),
    annotations,
  }, ({ query = '' }) => {
    const routes = searchCatalog(catalog, query).map(({ id, kind, name, summary }) => ({ id, kind, name, summary }))
    return result({ query, count: routes.length, routes })
  })

  server.registerTool('bit_teaching_get_route', {
    title: '查看教学工具入口',
    description: '按目录编号查看获取和接入方式、代表工具、验收状态，以及 skill 依赖的系统。',
    inputSchema: z.strictObject({ id: routeId }),
    annotations,
  }, ({ id }) => {
    const entry = catalog.byId.get(id)
    if (!entry) return result({ code: 'ROUTE_NOT_FOUND', message: '目录中没有这个编号。请先搜索入口。' }, true)
    return result({ route: entry })
  })

  return server
}
