import { useCallback, useRef } from 'react'
import {
  ReactFlow,
  Controls,
  Background,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
  MarkerType,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { nodeTypes } from './CustomNodes'
import { createNode } from '../utils/nodeFactory'

const EDGE_STYLES = {
  navigation: { stroke: '#3B82F6', strokeWidth: 2 },
  dataFlow: { stroke: '#F59E0B', strokeWidth: 2, strokeDasharray: '6 3' },
  trigger: { stroke: '#10B981', strokeWidth: 2, strokeDasharray: '2 4' },
}

const defaultEdgeOptions = {
  type: 'smoothstep',
  markerEnd: { type: MarkerType.ArrowClosed, width: 16, height: 16 },
  style: EDGE_STYLES.navigation,
}

export default function FlowCanvas({
  nodes,
  setNodes,
  edges,
  setEdges,
  onSelectionChange,
}) {
  const reactFlowWrapper = useRef(null)
  const reactFlowInstance = useRef(null)

  const onConnect = useCallback(
    (params) => {
      let edgeType = 'navigation'
      const srcHandle = params.sourceHandle
      if (srcHandle === 'right' || srcHandle === 'branch-true' || srcHandle === 'branch-false') {
        edgeType = 'trigger'
      }
      if (srcHandle && srcHandle.startsWith('comp-')) {
        edgeType = 'navigation'
      }
      const srcNode = nodes.find(n => n.id === params.source)
      if (srcNode?.type === 'action') edgeType = 'trigger'
      if (srcNode?.type === 'data') edgeType = 'dataFlow'
      const tgtNode = nodes.find(n => n.id === params.target)
      if (tgtNode?.type === 'data') edgeType = 'dataFlow'
      if (tgtNode?.type === 'action') edgeType = 'trigger'

      setEdges((eds) =>
        addEdge(
          {
            ...params,
            type: 'smoothstep',
            data: { trigger: '' },
            animated: edgeType === 'trigger',
            style: EDGE_STYLES[edgeType] || EDGE_STYLES.navigation,
            markerEnd: { type: MarkerType.ArrowClosed, width: 16, height: 16 },
          },
          eds
        )
      )
    },
    [setEdges, nodes]
  )

  const onDragOver = useCallback((event) => {
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
  }, [])

  const onDrop = useCallback(
    (event) => {
      event.preventDefault()
      const type = event.dataTransfer.getData('application/reactflow')
      if (!type) return

      const position = reactFlowInstance.current?.screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      })
      if (!position) return

      const newNode = createNode(type, position)
      setNodes((nds) => [...nds, newNode])
    },
    [setNodes]
  )

  const onInit = useCallback((instance) => {
    reactFlowInstance.current = instance
  }, [])

  const onNodesDelete = useCallback(
    (deleted) => {
      const deletedIds = new Set(deleted.map((n) => n.id))
      setEdges((eds) => eds.filter((e) => !deletedIds.has(e.source) && !deletedIds.has(e.target)))
    },
    [setEdges]
  )

  return (
    <div className="flow-canvas" ref={reactFlowWrapper}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={setNodes}
        onEdgesChange={setEdges}
        onConnect={onConnect}
        onInit={onInit}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onNodesDelete={onNodesDelete}
        onSelectionChange={onSelectionChange}
        nodeTypes={nodeTypes}
        defaultEdgeOptions={defaultEdgeOptions}
        fitView
        deleteKeyCode="Delete"
        multiSelectionKeyCode="Shift"
        snapToGrid
        snapGrid={[10, 10]}
        minZoom={0.1}
        maxZoom={4}
        wheelSensitivity={0.3}
      >
        <Controls showInteractive={false} position="bottom-left" />
        <Background color="#CBD5E1" gap={20} size={1} />
        <MiniMap
          nodeColor={(n) => {
            const colors = { page: '#3B82F6', action: '#10B981', data: '#F59E0B', condition: '#8B5CF6' }
            return colors[n.type] || '#94A3B8'
          }}
          maskColor="rgba(15, 23, 42, 0.3)"
          style={{ background: '#F8FAFC', border: '1px solid #CBD5E1', borderRadius: 6 }}
          position="bottom-right"
          pannable
          zoomable
        />
      </ReactFlow>
    </div>
  )
}
