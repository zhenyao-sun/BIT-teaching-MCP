import assert from 'node:assert/strict'
import test from 'node:test'
import { createCatalog, loadCatalog, searchCatalog } from '../src/catalog.js'

const ids = entries => entries.map(entry => entry.id)
const builtInIds = ['lexuemcp', 'jxzxehallmcp', 'dws']

async function loadBuiltIns() {
  const catalog = await loadCatalog()
  return createCatalog(builtInIds.map(id => catalog.byId.get(id)))
}

test('教学关键词、整句与多系统搜索', async () => {
  const catalog = await loadBuiltIns()
  assert.deepEqual(ids(searchCatalog(catalog)), builtInIds)
  assert.deepEqual(ids(searchCatalog(catalog, '作业')), ['lexuemcp'])
  assert.deepEqual(ids(searchCatalog(catalog, '帮我看看监考安排')), ['jxzxehallmcp'])
  assert.deepEqual(ids(searchCatalog(catalog, '钉钉群消息')), ['dws'])
  assert.deepEqual(ids(searchCatalog(catalog, ' ＤＷＳ ')), ['dws'])
  assert.deepEqual(ids(searchCatalog(catalog, '先查作业再看钉钉群消息')), ['lexuemcp', 'dws'])
  assert.deepEqual(ids(searchCatalog(catalog, '请把群附件里的 PDF 讲义传过去')), ['lexuemcp', 'dws'])
  assert.deepEqual(ids(searchCatalog(catalog, '课件 课表')), ['lexuemcp', 'jxzxehallmcp'])
  assert.deepEqual(searchCatalog(catalog, '光谱观测'), [])
})

test('用相同目录结构加入模拟 OA 和依赖多个系统的 skill', async () => {
  const current = await loadBuiltIns()
  const sample = {
    links: { acquire: 'https://example.invalid/' },
    setup: ['模拟安装说明'],
    examples: [],
    status: '模拟条目',
  }
  const oa = { ...sample, kind: 'mcp', id: 'mock-oa', name: '模拟 OA', summary: '模拟学院服务。', keywords: ['学院审批'] }
  const skill = {
    ...sample,
    kind: 'skill', id: 'mock-skill', name: '模拟提醒流程', summary: '模拟跨系统流程。', keywords: ['审批提醒'],
    dependsOn: ['mock-oa', 'dws'],
  }
  const extended = createCatalog([...current.routes, skill, oa])
  assert.deepEqual(ids(searchCatalog(extended, '学院审批')), ['mock-oa'])
  assert.deepEqual(ids(searchCatalog(extended, '审批提醒')), ['mock-skill'])
  assert.deepEqual(extended.byId.get('mock-skill').dependsOn, ['mock-oa', 'dws'])
  assert.throws(() => createCatalog([...current.routes, skill]), /mock-oa/)
  assert.throws(() => createCatalog([...current.routes, oa, oa]), /重复/)
  assert.equal(current.byId.has('mock-oa'), false)
})
