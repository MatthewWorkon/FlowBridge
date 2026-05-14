import { Handle, Position } from '@xyflow/react'

const TYPE_CONFIG = {
  page: { color: '#3B82F6', bg: '#EFF6FF', icon: '📱', label: '页面' },
  action: { color: '#10B981', bg: '#ECFDF5', icon: '⚡', label: '动作' },
  data: { color: '#F59E0B', bg: '#FFFBEB', icon: '🗄️', label: '数据' },
  condition: { color: '#8B5CF6', bg: '#F5F3FF', icon: '🔀', label: '条件' },
}

function BaseNode({ data, type, selected }) {
  const cfg = TYPE_CONFIG[type] || TYPE_CONFIG.page
  const components = data.components || []
  const fields = data.fields || []
  const state = data.state || {}
  const stateKeys = Object.keys(state)

  if (type === 'page') {
    return (
      <div
        className={`custom-node node-page-wide node-${type} ${selected ? 'selected' : ''}`}
        style={{ borderColor: selected ? cfg.color : '#E2E8F0' }}
      >
        <div className="node-header" style={{ background: cfg.color }}>
          <span className="node-icon">{cfg.icon}</span>
          <span className="node-type-label">{cfg.label}</span>
          <span className="node-label">{data.label || '未命名'}</span>
        </div>
        <div className="node-body">
          {data.description && <div className="page-desc">{data.description}</div>}
          {components.length > 0 && (
            <div className="page-components">
              {components.map((comp, i) => (
                <div key={i} className="comp-block">
                  <div className="comp-block-header">
                    <span className="comp-icon">📱</span>
                    <span className="comp-name">{comp}</span>
                  </div>
                  <div className="comp-block-body">{comp}交互区</div>
                  <Handle
                    type="source"
                    position={Position.Right}
                    id={`comp-${i}`}
                    className="comp-port-dot-handle"
                  />
                </div>
              ))}
            </div>
          )}
          {stateKeys.length > 0 && (
            <div className="page-state-row">
              {stateKeys.map((k) => (
                <span key={k} className="page-state-item">
                  <code className="page-state-key">{k}</code>
                  <span className="page-state-colon">:</span>
                  <code className="page-state-val">{state[k]}</code>
                </span>
              ))}
            </div>
          )}
        </div>
        <Handle type="target" position={Position.Top} className="handle" />
        <Handle type="source" position={Position.Bottom} className="handle" />
        <Handle type="target" position={Position.Left} id="left" className="handle handle-left" />
        <Handle type="source" position={Position.Right} id="right" className="handle handle-right" />
      </div>
    )
  }

  return (
    <div
      className={`custom-node node-${type} ${selected ? 'selected' : ''}`}
      style={{ borderColor: selected ? cfg.color : '#E2E8F0' }}
    >
      <div className="node-header" style={{ background: cfg.color }}>
        <span className="node-icon">{cfg.icon}</span>
        <span className="node-type-label">{cfg.label}</span>
        <span className="node-label">{data.label || '未命名'}</span>
      </div>
      <div className="node-body">
        {data.description && <div className="node-desc">{data.description}</div>}
        {type === 'data' && fields.length > 0 && (
          <div className="node-fields">
            {fields.slice(0, 4).map((f, i) => (
              <div key={i} className="field-row">
                <span className="field-name">{f.name}</span>
                <span className="field-type">{f.type}</span>
              </div>
            ))}
            {fields.length > 4 && <div className="field-more">+{fields.length - 4} more</div>}
          </div>
        )}
        {type === 'action' && (
          <div className="node-action-info">
            {data.trigger && <div className="action-row"><span className="action-key">触发:</span> {data.trigger}</div>}
            {data.api && <div className="action-row"><span className="action-key">API:</span> {data.api}</div>}
          </div>
        )}
        {type === 'condition' && (
          <div className="node-cond-info">
            <div className="cond-expression">{data.condition || '???'}</div>
            <div className="cond-branches">
              <span className="branch-true branch-port branch-true-port">
                ✓ {data.trueLabel || '是'}
                <Handle type="source" position={Position.Bottom} id="branch-true" className="sub-handle branch-handle-true" style={{ bottom: -6, left: '25%' }} />
              </span>
              <span className="branch-false branch-port branch-false-port">
                ✗ {data.falseLabel || '否'}
                <Handle type="source" position={Position.Bottom} id="branch-false" className="sub-handle branch-handle-false" style={{ bottom: -6, right: '25%' }} />
              </span>
            </div>
          </div>
        )}
      </div>
      <Handle type="target" position={Position.Top} className="handle" />
      <Handle type="source" position={Position.Bottom} className="handle" />
      <Handle type="target" position={Position.Left} id="left" className="handle handle-left" />
      <Handle type="source" position={Position.Right} id="right" className="handle handle-right" />
    </div>
  )
}

export function PageNode(props) { return <BaseNode {...props} type="page" /> }
export function ActionNode(props) { return <BaseNode {...props} type="action" /> }
export function DataNode(props) { return <BaseNode {...props} type="data" /> }
export function ConditionNode(props) { return <BaseNode {...props} type="condition" /> }

export const nodeTypes = {
  page: PageNode,
  action: ActionNode,
  data: DataNode,
  condition: ConditionNode,
}

export { TYPE_CONFIG }
