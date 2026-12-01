import assert from 'node:assert/strict'
import { tmpdir } from 'node:os'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { Client } from '@modelcontextprotocol/client'
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio'

test('本地 STDIO 发现两个只读工具，并返回目录及详情', async t => {
  const client = new Client({ name: 'bit-teaching-test', version: '1.0.0' })
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [fileURLToPath(new URL('../src/main.js', import.meta.url))],
    cwd: tmpdir(),
  })
  t.after(() => client.close())
  await client.connect(transport)
  const inventory = await client.listTools()
  assert.deepEqual(inventory.tools.map(tool => tool.name).sort(), ['bit_teaching_get_route', 'bit_teaching_list_routes'])
  for (const tool of inventory.tools) {
    assert.equal(tool.annotations.readOnlyHint, true)
    assert.equal(tool.annotations.openWorldHint, false)
  }

  const call = (name, args) => client.callTool({ name, arguments: args })
  const list = 'bit_teaching_list_routes'
  const get = 'bit_teaching_get_route'
  const all = (await call(list, {})).structuredContent
  assert.equal(all.count, all.routes.length)
  for (const [query, id] of [['作业', 'lexuemcp'], ['监考安排', 'jxzxehallmcp'], ['钉钉群消息', 'dws']]) {
    assert.ok(all.routes.some(route => route.id === id))
    const match = await call(list, { query })
    assert.ok(match.structuredContent.routes.some(route => route.id === id))
    const detail = await call(get, { id })
    assert.equal(detail.structuredContent.route.id, id)
    assert.match(detail.structuredContent.route.links.acquire, /^https:\/\/github\.com\//)
    assert.ok(detail.structuredContent.route.setup.length)
    assert.ok(detail.structuredContent.route.examples.length)
    assert.ok(detail.structuredContent.route.status)
    assert.deepEqual(JSON.parse(detail.content[0].text), detail.structuredContent)
  }

  const query = 'mcp-test-no-match-573cdfc7'
  const noMatch = await call(list, { query })
  assert.deepEqual(noMatch.structuredContent, { query, count: 0, routes: [] })
  const missing = await call(get, { id: query })
  assert.equal(missing.isError, true)
  assert.equal(missing.structuredContent.code, 'ROUTE_NOT_FOUND')
})
