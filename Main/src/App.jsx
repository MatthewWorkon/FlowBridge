import { useState, useCallback, useMemo } from 'react'
import FlowCanvas from './components/FlowCanvas'
import NodePalette from './components/NodePalette'
import PropertyPanel from './components/PropertyPanel'
import CodePanel from './components/CodePanel'
import {
  graphToMermaid,
  graphToMermaidSequence,
  graphToMarkdown,
  graphToJSON,
  mermaidToGraph,
  jsonToGraph,
} from './utils/converters'

const INITIAL_NODES = [
  {
    id: 'home',
    type: 'page',
    position: { x: 300, y: 0 },
    data: { label: '首页', description: '应用入口页面', components: ['导航栏', '内容列表', '底部Tab'], state: { items: 'Array<Item>', loading: 'boolean' }, onEnter: 'fetchItems()', onLeave: '' },
  },
  {
    id: 'login',
    type: 'page',
    position: { x: 80, y: 200 },
    data: { label: '登录页', description: '用户登录表单', components: ['用户名输入', '密码输入', '登录按钮'], state: { username: 'string', password: 'string', error: 'string|null' } },
  },
  {
    id: 'auth',
    type: 'action',
    position: { x: 80, y: 420 },
    data: { label: '验证用户', description: '调用后端验证接口', type: 'system', trigger: '点击登录按钮', api: 'POST /api/auth/login', success: '获取Token', failure: '显示错误信息' },
  },
  {
    id: 'dashboard',
    type: 'page',
    position: { x: 300, y: 400 },
    data: { label: '主页', description: '用户主界面', components: ['侧边栏', '内容区', '顶部导航'], state: { user: 'User', notifications: 'Array<Notification>' } },
  },
  {
    id: 'user-data',
    type: 'data',
    position: { x: 560, y: 420 },
    data: { label: '用户数据', shape: 'store', description: '本地用户状态', fields: [{ name: 'token', type: 'string' }, { name: 'userInfo', type: 'Object' }, { name: 'isLoggedIn', type: 'boolean' }], source: 'localStorage' },
  },
]

const INITIAL_EDGES = [
  { id: 'e-home-login', source: 'home', target: 'login', type: 'smoothstep', data: { trigger: '点击登录' }, style: { stroke: '#3B82F6', strokeWidth: 2 }, markerEnd: { type: 'ArrowClosed', width: 16, height: 16 } },
  { id: 'e-login-auth', source: 'login', target: 'auth', type: 'smoothstep', data: { trigger: '提交表单' }, style: { stroke: '#10B981', strokeWidth: 2, strokeDasharray: '2 4' }, animated: true, markerEnd: { type: 'ArrowClosed', width: 16, height: 16 } },
  { id: 'e-auth-dashboard', source: 'auth', target: 'dashboard', type: 'smoothstep', data: { trigger: '验证成功' }, style: { stroke: '#3B82F6', strokeWidth: 2 }, markerEnd: { type: 'ArrowClosed', width: 16, height: 16 } },
  { id: 'e-auth-login', source: 'auth', target: 'login', type: 'smoothstep', data: { trigger: '验证失败' }, style: { stroke: '#EF4444', strokeWidth: 2 }, markerEnd: { type: 'ArrowClosed', width: 16, height: 16 } },
  { id: 'e-auth-userdata', source: 'auth', target: 'user-data', type: 'smoothstep', data: { payload: 'Token+UserInfo', direction: 'write' }, style: { stroke: '#F59E0B', strokeWidth: 2, strokeDasharray: '6 3' }, markerEnd: { type: 'ArrowClosed', width: 16, height: 16 } },
  { id: 'e-home-dashboard', source: 'home', target: 'dashboard', type: 'smoothstep', data: { trigger: '已登录直接进入' }, style: { stroke: '#3B82F6', strokeWidth: 2, strokeDasharray: '6 3' }, markerEnd: { type: 'ArrowClosed', width: 16, height: 16 } },
]

export default function App() {
  const [nodes, setNodes] = useState(INITIAL_NODES)
  const [edges, setEdges] = useState(INITIAL_EDGES)
  const [selectedNode, setSelectedNode] = useState(null)
  const [selectedEdge, setSelectedEdge] = useState(null)
  const [showCode, setShowCode] = useState(true)
  const [showProperties, setShowProperties] = useState(true)

  const onSelectionChange = useCallback(({ nodes: selNodes, edges: selEdges }) => {
    if (selNodes?.length) {
      setSelectedNode(selNodes[0])
      setSelectedEdge(null)
      setShowProperties(true)
    } else if (selEdges?.length) {
      setSelectedEdge(selEdges[0])
      setSelectedNode(null)
      setShowProperties(true)
    } else {
      setSelectedNode(null)
      setSelectedEdge(null)
    }
  }, [])

  const onUpdateNode = useCallback((nodeId, dataUpdate) => {
    setNodes((nds) =>
      nds.map((n) => (n.id === nodeId ? { ...n, data: { ...n.data, ...dataUpdate } } : n))
    )
    setSelectedNode((prev) =>
      prev?.id === nodeId ? { ...prev, data: { ...prev.data, ...dataUpdate } } : prev
    )
  }, [])

  const onUpdateEdge = useCallback((edgeId, key, value) => {
    setEdges((eds) => {
      const EDGE_STYLES = {
        navigation: { stroke: '#3B82F6', strokeWidth: 2 },
        dataFlow: { stroke: '#F59E0B', strokeWidth: 2, strokeDasharray: '6 3' },
        trigger: { stroke: '#10B981', strokeWidth: 2, strokeDasharray: '2 4' },
      }
      return eds.map((e) => {
        if (e.id !== edgeId) return e
        if (key === 'type') {
          return { ...e, type: 'smoothstep', data: { ...e.data }, style: EDGE_STYLES[value] || EDGE_STYLES.navigation, animated: value === 'trigger' }
        }
        return { ...e, data: { ...e.data, [key]: value } }
      })
    })
    setSelectedEdge((prev) => {
      if (!prev || prev.id !== edgeId) return prev
      if (key === 'type') {
        const EDGE_STYLES = {
          navigation: { stroke: '#3B82F6', strokeWidth: 2 },
          dataFlow: { stroke: '#F59E0B', strokeWidth: 2, strokeDasharray: '6 3' },
          trigger: { stroke: '#10B981', strokeWidth: 2, strokeDasharray: '2 4' },
        }
        return { ...prev, type: 'smoothstep', data: { ...prev.data }, style: EDGE_STYLES[value] || EDGE_STYLES.navigation }
      }
      return { ...prev, data: { ...prev.data, [key]: value } }
    })
  }, [])

  const handleImportMermaid = useCallback((mermaidStr) => {
    const { nodes: newNodes, edges: newEdges } = mermaidToGraph(mermaidStr)
    setNodes(newNodes)
    setEdges(newEdges)
    setSelectedNode(null)
    setSelectedEdge(null)
  }, [])

  const handleImportJSON = useCallback((jsonStr) => {
    const { nodes: newNodes, edges: newEdges } = jsonToGraph(jsonStr)
    setNodes(newNodes)
    setEdges(newEdges)
    setSelectedNode(null)
    setSelectedEdge(null)
  }, [])

  const mermaidFlow = useMemo(() => graphToMermaid(nodes, edges), [nodes, edges])
  const mermaidSeq = useMemo(() => graphToMermaidSequence(nodes, edges), [nodes, edges])
  const markdown = useMemo(() => graphToMarkdown(nodes, edges), [nodes, edges])
  const jsonSchema = useMemo(() => graphToJSON(nodes, edges), [nodes, edges])

  const handleClear = () => {
    if (window.confirm('确认清空画布？此操作不可恢复。')) {
      setNodes([])
      setEdges([])
      setSelectedNode(null)
      setSelectedEdge(null)
    }
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-left">
          <span className="logo">🌉</span>
          <h1>FlowBridge</h1>
          <span className="tagline">逻辑桥 | AI时代的交互逻辑原型工具</span>
        </div>
        <div className="header-center">
          <span className="stats">{nodes.length} 节点 · {edges.length} 连线</span>
        </div>
        <div className="header-right">
          <button
            className={`header-btn ${showCode ? 'active' : ''}`}
            onClick={() => setShowCode(!showCode)}
          >
            📄 语料面板
          </button>
          <button
            className={`header-btn ${showProperties ? 'active' : ''}`}
            onClick={() => setShowProperties(!showProperties)}
          >
            🎯 属性面板
          </button>
          <button className="header-btn danger" onClick={handleClear}>🗑️ 清空</button>
        </div>
      </header>

      <main className="app-body">
        <NodePalette />

        <div className="app-center">
          <FlowCanvas
            nodes={nodes}
            setNodes={setNodes}
            edges={edges}
            setEdges={setEdges}
            onSelectionChange={onSelectionChange}
          />
        </div>

        {showProperties && (
          <aside className="app-right">
            <PropertyPanel
              selectedNode={selectedNode}
              selectedEdge={selectedEdge}
              onUpdateNode={onUpdateNode}
              onUpdateEdge={onUpdateEdge}
              nodes={nodes}
            />
          </aside>
        )}
      </main>

      {showCode && (
        <footer className="app-footer">
          <CodePanel
            mermaidFlow={mermaidFlow}
            mermaidSeq={mermaidSeq}
            markdown={markdown}
            jsonSchema={jsonSchema}
            onImportMermaid={handleImportMermaid}
            onImportJSON={handleImportJSON}
          />
        </footer>
      )}
    </div>
  )
}
