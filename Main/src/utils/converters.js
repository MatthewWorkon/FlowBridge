import dagre from '@dagrejs/dagre'

function compName(c) {
  return typeof c === 'string' ? c : (c.name || '')
}

function compPortLabel(nid, port, nodes) {
  if (!port) return ''
  if (port.startsWith('comp-')) {
    const idx = parseInt(port.substring(5))
    const n = nodes.find(n => n.id === nid)
    if (n?.data?.components?.[idx]) return compName(n.data.components[idx])
  }
  if (port.startsWith('compIn-')) {
    const idx = parseInt(port.substring(7))
    const n = nodes.find(n => n.id === nid)
    if (n?.data?.components?.[idx]) return compName(n.data.components[idx])
  }
  if (port === 'branch-true') return '真分支'
  if (port === 'branch-false') return '假分支'
  return ''
}

export function graphToMermaid(nodes, edges) {
  if (!nodes.length) return 'flowchart TD\n    empty[空画布 - 添加节点开始]'

  const lines = ['flowchart TD']
  const nodeDefs = []
  const edgeDefs = []

  for (const node of nodes) {
    const safeId = safeName(node.id)
    const label = (node.data.label || node.id).replace(/[[\]{}()"]/g, '')
    switch (node.type) {
      case 'page':
        nodeDefs.push(`    ${safeId}["🖥️ ${label}"]`)
        break
      case 'action':
        nodeDefs.push(`    ${safeId}["⚡ ${label}"]`)
        break
      case 'data':
        nodeDefs.push(`    ${safeId}[("🗄️ ${label}")]`)
        break
      case 'condition':
        nodeDefs.push(`    ${safeId}{"🔀 ${label}"}`)
        break
      default:
        nodeDefs.push(`    ${safeId}["${label}"]`)
    }
    const comps = node.data.components || []
    for (let j = 0; j < comps.length; j++) {
      nodeDefs.push(`    ${safeId}_c${j}["${compName(comps[j])}"]`)
    }
  }

  for (const edge of edges) {
    const srcCmp = edge.sourcePort?.startsWith('comp-') ? safeName(edge.source) + '_c' + edge.sourcePort.substring(5) : safeName(edge.source)
    const tgtCmp = edge.targetPort?.startsWith('compIn-') ? safeName(edge.target) + '_c' + edge.targetPort.substring(7) : safeName(edge.target)
    const lbl = edge.data?.label || edge.data?.trigger || edge.data?.event || ''
    const arrow = edge.type === 'dataFlow' ? '-.->' : edge.type === 'trigger' ? '==>' : '-->'
    if (lbl) {
      edgeDefs.push(`    ${srcCmp} ${arrow}|${lbl}| ${tgtCmp}`)
    } else {
      edgeDefs.push(`    ${srcCmp} ${arrow} ${tgtCmp}`)
    }
  }

  return [...lines, ...nodeDefs, '', ...edgeDefs].join('\n')
}

export function graphToMermaidSequence(nodes, edges) {
  if (!nodes.length) return 'sequenceDiagram\n    Note over 用户: 空画布'

  const pages = nodes.filter(n => n.type === 'page')
  const actions = nodes.filter(n => n.type === 'action')
  const participants = [
    { id: 'U', name: '用户' },
    ...pages.map((n, i) => ({ id: safeName(n.id), name: n.data.label || n.id })),
    ...actions.map((n, i) => ({ id: safeName(n.id), name: n.data.label || n.id })),
  ]

  const lines = ['sequenceDiagram']
  for (const p of participants) {
    lines.push(`    participant ${p.id} as ${p.name}`)
  }

  for (const edge of edges) {
    const srcNode = nodes.find(n => n.id === edge.source)
    const tgtNode = nodes.find(n => n.id === edge.target)
    if (!srcNode || !tgtNode) continue

    const src = srcNode.type === 'page' || srcNode.type === 'action' ? safeName(edge.source) : 'U'
    const tgt = safeName(edge.target)
    let lbl = edge.data?.label || edge.data?.trigger || edge.data?.event || '交互'
    const srcComp = compPortLabel(edge.source, edge.sourcePort, nodes)
    const tgtComp = compPortLabel(edge.target, edge.targetPort, nodes)
    if (srcComp) lbl = srcComp + ': ' + lbl
    if (tgtComp) lbl = lbl + ' → ' + tgtComp
    const arrow = edge.type === 'dataFlow' ? '-->>' : '->>'
    lines.push(`    ${src}${arrow}${tgt}: ${lbl}`)
  }

  return lines.join('\n')
}

export function graphToMarkdown(nodes, edges) {
  if (!nodes.length) return '# 空项目\n\n画布为空，请添加节点开始设计。'

  const sections = []
  sections.push('# 产品交互逻辑文档\n')
  sections.push('> 由 FlowBridge 自动生成\n')

  const pages = nodes.filter(n => n.type === 'page')
  const actions = nodes.filter(n => n.type === 'action')
  const dataNodes = nodes.filter(n => n.type === 'data')
  const conditions = nodes.filter(n => n.type === 'condition')

  if (pages.length) {
    sections.push('\n## 页面清单\n')
    for (const p of pages) {
      sections.push(`### 📱 ${p.data.label || p.id}\n`)
      if (p.data.description) sections.push(`${p.data.description}\n`)
      const comps = p.data.components || []
      if (comps.length) {
        sections.push('**组件:**\n')
        for (let ci = 0; ci < comps.length; ci++) {
          const cName = compName(comps[ci])
          const cInter = typeof comps[ci] === 'string' ? '' : (comps[ci].interaction || '')
          const compOutEdges = edges.filter(e => e.source === p.id && e.sourcePort === `comp-${ci}`)
          const compInEdges = edges.filter(e => e.target === p.id && e.targetPort === `compIn-${ci}`)
          sections.push(`- **${cName}**${cInter ? ' — ' + cInter : ''}`)
          for (const coe of compOutEdges) {
            const tgt = nodes.find(n => n.id === coe.target)
            const tgtC = compPortLabel(coe.target, coe.targetPort, nodes)
            const lbl = coe.data?.trigger || coe.data?.label || ''
            sections.push(`  - → ${tgt?.data?.label || coe.target}${tgtC ? '.' + tgtC : ''}${lbl ? ' (' + lbl + ')' : ''}`)
          }
          for (const cie of compInEdges) {
            const src = nodes.find(n => n.id === cie.source)
            const srcC = compPortLabel(cie.source, cie.sourcePort, nodes)
            const lbl = cie.data?.trigger || cie.data?.label || ''
            sections.push(`  - ← ${src?.data?.label || cie.source}${srcC ? '.' + srcC : ''}${lbl ? ' (' + lbl + ')' : ''}`)
          }
        }
        sections.push('')
      }
      if (p.data.state && Object.keys(p.data.state).length) {
        sections.push('**状态:**')
        for (const [k, v] of Object.entries(p.data.state)) {
          sections.push(`- \`${k}\`: ${v}`)
        }
        sections.push('')
      }

      const outEdges = edges.filter(e => e.source === p.id)
      const inEdges = edges.filter(e => e.target === p.id)
      if (outEdges.length) {
        sections.push('**页面级出口交互:**')
        for (const e of outEdges) {
          const target = nodes.find(n => n.id === e.target)
          const label = e.data?.trigger || e.data?.label || e.data?.event || ''
          const srcC = compPortLabel(e.source, e.sourcePort, nodes)
          sections.push(`- → ${target?.data?.label || e.target}${srcC ? ' (' + srcC + ')' : ''}${label ? ' ' + label : ''}`)
        }
        sections.push('')
      }
      if (inEdges.length) {
        sections.push('**页面级入口来源:**')
        for (const e of inEdges) {
          const source = nodes.find(n => n.id === e.source)
          const label = e.data?.trigger || e.data?.label || e.data?.event || ''
          const tgtC = compPortLabel(e.target, e.targetPort, nodes)
          sections.push(`- ← ${source?.data?.label || e.source}${tgtC ? ' (' + tgtC + ')' : ''}${label ? ' ' + label : ''}`)
        }
        sections.push('')
      }
    }
  }

  if (actions.length) {
    sections.push('\n## 动作定义\n')
    for (const a of actions) {
      sections.push(`### ⚡ ${a.data.label || a.id}\n`)
      if (a.data.trigger) sections.push(`**触发条件:** ${a.data.trigger}\n`)
      if (a.data.api) sections.push(`**API调用:** \`${a.data.api}\`\n`)
      if (a.data.success) sections.push(`**成功:** ${a.data.success}\n`)
      if (a.data.failure) sections.push(`**失败:** ${a.data.failure}\n`)
    }
  }

  if (dataNodes.length) {
    sections.push('\n## 数据实体\n')
    for (const d of dataNodes) {
      sections.push(`### 🗄️ ${d.data.label || d.id}\n`)
      if (d.data.source) sections.push(`**来源:** ${d.data.source}\n`)
      if (d.data.fields?.length) {
        sections.push('| 字段 | 类型 |')
        sections.push('|------|------|')
        for (const f of d.data.fields) {
          sections.push(`| ${f.name} | ${f.type} |`)
        }
        sections.push('')
      }
    }
  }

  if (conditions.length) {
    sections.push('\n## 条件分支\n')
    for (const c of conditions) {
      sections.push(`### 🔀 ${c.data.label || c.id}\n`)
      sections.push(`**条件:** \`${c.data.condition || '???'}\`\n`)
      sections.push(`- ✓ 真 → ${c.data.trueLabel || '是'}`)
      sections.push(`- ✗ 假 → ${c.data.falseLabel || '否'}\n`)
    }
  }

  sections.push('\n## Mermaid 流程图\n')
  sections.push('```mermaid')
  sections.push(graphToMermaid(nodes, edges))
  sections.push('```\n')

  sections.push('\n## Mermaid 序列图\n')
  sections.push('```mermaid')
  sections.push(graphToMermaidSequence(nodes, edges))
  sections.push('```\n')

  return sections.join('\n')
}

export function graphToJSON(nodes, edges) {
  const pages = nodes.filter(n => n.type === 'page').map(n => ({
    id: n.id,
    name: n.data.label,
    description: n.data.description || '',
    components: (n.data.components || []).map(c =>
      typeof c === 'string' ? { id: '', name: c, interaction: '' } : { id: c.id || '', name: c.name || '', interaction: c.interaction || '' }
    ),
    state: n.data.state || {},
    onEnter: n.data.onEnter || '',
    onLeave: n.data.onLeave || '',
  }))

  const actions = nodes.filter(n => n.type === 'action').map(n => ({
    id: n.id,
    name: n.data.label,
    type: n.data.type || 'user',
    description: n.data.description || '',
    trigger: n.data.trigger || '',
    payload: n.data.payload || {},
    api: n.data.api || '',
    success: n.data.success || '',
    failure: n.data.failure || '',
  }))

  const dataEntities = nodes.filter(n => n.type === 'data').map(n => ({
    id: n.id,
    name: n.data.label,
    shape: n.data.shape || 'entity',
    description: n.data.description || '',
    fields: n.data.fields || [],
    source: n.data.source || '',
  }))

  const conditions = nodes.filter(n => n.type === 'condition').map(n => ({
    id: n.id,
    name: n.data.label,
    condition: n.data.condition || '',
    trueLabel: n.data.trueLabel || '是',
    falseLabel: n.data.falseLabel || '否',
  }))

  const flows = edges.map(e => {
    const f = {
      id: e.id,
      source: e.source,
      target: e.target,
      type: e.type || 'navigation',
      ...(e.sourcePort ? { sourcePort: e.sourcePort } : {}),
      ...(e.targetPort ? { targetPort: e.targetPort } : {}),
      ...e.data,
    }
    return f
  })

  const doc = {
    version: '1.0',
    generator: 'FlowBridge',
    pages,
    actions,
    dataEntities,
    conditions,
    flows,
  }

  return JSON.stringify(doc, null, 2)
}

export function mermaidToGraph(mermaidStr) {
  const nodes = []
  const edges = []
  const nodeMap = {}

  const lines = mermaidStr.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('flowchart') && !l.startsWith('graph') && !l.startsWith('%%'))

  const nodePattern = /^(\w+)(\[["\s]*(.+?)["\s]*\]|\[?\((.+?)\)\]?|\{(.+?)\}|\(\((.+?)\)\)|\[\((.+?)\)\]|>(.+?)<|$)/
  const edgePattern = /^(\w+)\s*(-->|==>|-.->|--)\s*(?:\|(.+?)\|\s*)?(\w+)/

  for (const line of lines) {
    const edgeMatch = line.match(edgePattern)
    if (edgeMatch) {
      const [, srcId, arrow, label, tgtId] = edgeMatch
      if (!nodeMap[srcId]) {
        nodeMap[srcId] = { id: srcId, type: 'page', data: { label: srcId } }
        nodes.push(nodeMap[srcId])
      }
      if (!nodeMap[tgtId]) {
        nodeMap[tgtId] = { id: tgtId, type: 'page', data: { label: tgtId } }
        nodes.push(nodeMap[tgtId])
      }
      let edgeType = 'navigation'
      if (arrow === '-.->') edgeType = 'dataFlow'
      else if (arrow === '==>') edgeType = 'trigger'

      const edgeData = {}
      if (label) {
        if (edgeType === 'navigation') edgeData.trigger = label
        else if (edgeType === 'dataFlow') edgeData.payload = label
        else edgeData.event = label
      }

      edges.push({
        id: `e-${srcId}-${tgtId}`,
        source: srcId,
        target: tgtId,
        type: edgeType,
        data: edgeData,
      })
      continue
    }

    const cleanLine = line.replace(/^\s+/, '')
    const nodeMatch = cleanLine.match(/^(\w+)(\[\("?(.+?)"?\)\]|\(\("?(.+?)"?\)\)|\{"?(.+?)"?\}|\["?(.+?)"?\]|>(.+?)<)/)
    if (nodeMatch) {
      const id = nodeMatch[1]
      const label = nodeMatch[3] || nodeMatch[4] || nodeMatch[5] || nodeMatch[6] || nodeMatch[7] || id
      let nodeType = 'page'
      if (nodeMatch[2].startsWith('[(')) nodeType = 'data'
      else if (nodeMatch[2].startsWith('{')) nodeType = 'condition'

      const cleanedLabel = label.replace(/^[🖥️⚡🗄️🔀]\s*/, '')
      nodeMap[id] = { id, type: nodeType, data: { label: cleanedLabel } }
      const existingIdx = nodes.findIndex(n => n.id === id)
      if (existingIdx >= 0) {
        nodes[existingIdx] = nodeMap[id]
      } else {
        nodes.push(nodeMap[id])
      }
      continue
    }
  }

  return layoutGraph(nodes, edges)
}

export function jsonToGraph(jsonStr) {
  const doc = JSON.parse(jsonStr)

  const nodes = []
  const edges = []

  const typeMap = {
    pages: 'page',
    actions: 'action',
    dataEntities: 'data',
    conditions: 'condition',
  }

  for (const [key, nodeType] of Object.entries(typeMap)) {
    const items = doc[key] || []
    for (const item of items) {
      nodes.push({
        id: item.id,
        type: nodeType,
        data: { ...item },
        position: { x: 0, y: 0 },
      })
    }
  }

  for (const flow of doc.flows || []) {
    const edgeData = { ...flow }
    delete edgeData.id
    delete edgeData.source
    delete edgeData.target
    delete edgeData.type
    delete edgeData.sourcePort
    delete edgeData.targetPort
    const edge = {
      id: flow.id || `e-${flow.source}-${flow.target}`,
      source: flow.source,
      target: flow.target,
      type: flow.type || 'navigation',
      data: edgeData,
    }
    if (flow.sourcePort) edge.sourcePort = flow.sourcePort
    if (flow.targetPort) edge.targetPort = flow.targetPort
    edges.push(edge)
  }

  return layoutGraph(nodes, edges)
}

function layoutGraph(nodes, edges) {
  if (!nodes.length) return { nodes, edges }

  const g = new dagre.graphlib.Graph()
  g.setDefaultEdgeLabel(() => ({}))
  g.setGraph({ rankdir: 'TB', nodesep: 60, ranksep: 80 })

  for (const node of nodes) {
    g.setNode(node.id, { width: 220, height: 120 })
  }
  for (const edge of edges) {
    g.setEdge(edge.source, edge.target)
  }

  dagre.layout(g)

  const layoutedNodes = nodes.map(node => {
    const pos = g.node(node.id)
    return {
      ...node,
      position: pos ? { x: pos.x - 110, y: pos.y - 60 } : { x: 0, y: 0 },
    }
  })

  return { nodes: layoutedNodes, edges }
}

function safeName(id) {
  return id.replace(/[^a-zA-Z0-9_]/g, '_').replace(/^(\d)/, '_$1')
}
