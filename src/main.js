import { StdioServerTransport } from '@modelcontextprotocol/server/stdio'
import { loadCatalog } from './catalog.js'
import { buildServer } from './server.js'

try {
  const catalog = await loadCatalog()
  const server = buildServer(catalog)
  await server.connect(new StdioServerTransport())
} catch (error) {
  process.stderr.write(`BIT-teaching-MCP 未能启动。请检查 routes.json 和本地依赖。\n${error.message}\n`)
  process.exitCode = 1
}
