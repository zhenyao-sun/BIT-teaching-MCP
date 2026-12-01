import { readFile } from 'node:fs/promises'
import { z } from 'zod/v4'

export const routeId = z.string().max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
const text = z.string().trim().min(1)
const link = z.url({ protocol: /^https$/ })
const base = {
  id: routeId,
  name: text,
  summary: text,
  keywords: z.array(text),
  links: z.strictObject({ acquire: link, docs: link.optional(), evidence: link.optional() }),
  setup: z.array(text),
  examples: z.array(z.strictObject({ name: text, description: text })),
  status: text,
}
const route = z.discriminatedUnion('kind', [
  z.strictObject({ ...base, kind: z.enum(['mcp', 'cli']) }),
  z.strictObject({ ...base, kind: z.literal('skill'), dependsOn: z.array(routeId) }),
])

export function createCatalog(entries) {
  const routes = z.array(route).parse(entries)
  const byId = new Map()
  for (const entry of routes) {
    if (byId.has(entry.id)) throw new Error(`目录条目编号重复：${entry.id}`)
    byId.set(entry.id, entry)
  }
  for (const entry of routes) {
    if (entry.kind !== 'skill') continue
    for (const id of entry.dependsOn) {
      const target = byId.get(id)
      if (!target || target.kind === 'skill') throw new Error(`skill 依赖的系统未登记：${id}`)
    }
  }
  return { routes, byId }
}

export async function loadCatalog() {
  const source = await readFile(new URL('../routes.json', import.meta.url), 'utf8')
  return createCatalog(JSON.parse(source))
}

const normalize = text => text.normalize('NFKC').trim().toLowerCase()

export function searchCatalog(catalog, query = '') {
  const normalized = normalize(query)
  if (!normalized) return catalog.routes
  const tokens = normalized.split(/\s+/u)
  return catalog.routes.filter(entry => {
    const searchable = [entry.id, entry.name, entry.summary, ...entry.keywords].map(normalize)
    return tokens.some(token => searchable.some(field => field.includes(token)))
      || entry.keywords.some(keyword => normalized.includes(normalize(keyword)))
  })
}
