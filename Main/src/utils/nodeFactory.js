import { TYPE_CONFIG } from './CustomNodes'

const NODE_DEFAULTS = {
  page: { label: '新页面', description: '', components: [], state: {}, onEnter: '', onLeave: '' },
  action: { label: '新动作', description: '', type: 'user', trigger: '', payload: {}, api: '', success: '', failure: '' },
  data: { label: '新数据', description: '', shape: 'entity', fields: [], source: '' },
  condition: { label: '新条件', description: '', condition: '', trueLabel: '是', falseLabel: '否' },
}

let idCounter = 0
function nextId(type) {
  idCounter++
  return `${type}-${Date.now()}-${idCounter}`
}

export function createNode(type, position, overrides = {}) {
  const id = nextId(type)
  return {
    id,
    type,
    position,
    data: { ...NODE_DEFAULTS[type], ...overrides },
  }
}

export function createEdge(source, target, edgeType = 'navigation', overrides = {}) {
  const id = `e-${source}-${target}`
  const defaults = {
    navigation: { label: '', trigger: '', params: '' },
    dataFlow: { label: '', payload: '', direction: 'write' },
    trigger: { label: '', event: '', description: '' },
  }
  return {
    id,
    source,
    target,
    type: edgeType,
    data: { ...(defaults[edgeType] || defaults.navigation), ...overrides },
    animated: edgeType === 'trigger',
    style: edgeStyle(edgeType),
  }
}

export function edgeStyle(edgeType) {
  switch (edgeType) {
    case 'navigation': return { stroke: '#3B82F6', strokeWidth: 2 }
    case 'dataFlow': return { stroke: '#F59E0B', strokeWidth: 2, strokeDasharray: '6 3' }
    case 'trigger': return { stroke: '#10B981', strokeWidth: 2, strokeDasharray: '2 4' }
    default: return { stroke: '#94A3B8', strokeWidth: 2 }
  }
}

export const EDGE_TYPES_CONFIG = {
  navigation: { label: '页面导航', color: '#3B82F6', icon: '→' },
  dataFlow: { label: '数据流', color: '#F59E0B', icon: '⇢' },
  trigger: { label: '事件触发', color: '#10B981', icon: '⚡→' },
}
