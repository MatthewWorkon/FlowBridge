import { TYPE_CONFIG } from './CustomNodes'

const NODE_TYPES = [
  { type: 'page', ...TYPE_CONFIG.page },
  { type: 'action', ...TYPE_CONFIG.action },
  { type: 'data', ...TYPE_CONFIG.data },
  { type: 'condition', ...TYPE_CONFIG.condition },
]

export default function NodePalette({ onAddNode }) {
  const onDragStart = (event, nodeType) => {
    event.dataTransfer.setData('application/reactflow', nodeType)
    event.dataTransfer.effectAllowed = 'move'
  }

  return (
    <div className="node-palette">
      <div className="palette-header">
        <h3>节点类型</h3>
        <span className="palette-hint">拖拽到画布</span>
      </div>
      <div className="palette-items">
        {NODE_TYPES.map(({ type, color, bg, icon, label }) => (
          <div
            key={type}
            className="palette-item"
            style={{ borderLeftColor: color, background: bg }}
            draggable
            onDragStart={(e) => onDragStart(e, type)}
          >
            <span className="palette-icon">{icon}</span>
            <span className="palette-label">{label}</span>
          </div>
        ))}
      </div>
      <div className="palette-section">
        <div className="palette-header">
          <h3>连线类型</h3>
        </div>
        <div className="palette-edges">
          <div className="palette-edge">
            <span className="edge-line" style={{ background: '#3B82F6' }} />
            <span>页面导航</span>
          </div>
          <div className="palette-edge">
            <span className="edge-line dashed" style={{ background: '#F59E0B' }} />
            <span>数据流</span>
          </div>
          <div className="palette-edge">
            <span className="edge-line dotted" style={{ background: '#10B981' }} />
            <span>事件触发</span>
          </div>
        </div>
      </div>
      <div className="palette-tips">
        <p>💡 拖拽节点到画布创建</p>
        <p>🔗 从节点端口拖出连线</p>
        <p>📝 点击节点编辑属性</p>
        <p>🗑️ Delete键删除选中</p>
      </div>
    </div>
  )
}
