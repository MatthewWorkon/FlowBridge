import { useState, useEffect, useRef, useMemo } from 'react'
import { createPortal } from 'react-dom'

const FIELD_TYPES = ['string', 'number', 'boolean', 'Array', 'Object', 'Date', 'any']

const INFO_TIPS = {
  components: '这个页面上有哪些"零件"？\n比如按钮、输入框、列表、弹窗等，就像搭积木一样列出用到的积木块。\n例子：导航栏、登录按钮、商品列表',
  state: '页面在运行时需要"记住"哪些信息？\nKey 是信息的名字，Type 是信息是什么类型的数据。\n比如 Key 填 username，Type 填 string（文字）；\nKey 填 age，Type 填 number（数字）',
  stateKey: '信息的名字，就像给一个盒子贴标签。\n比如：username、age、isLoggedIn',
  stateType: '这个信息是什么类型的数据：\n• string = 文字（如 "张三"）\n• number = 数字（如 18）\n• boolean = 是/否（如 true/false）\n• Array＜类型＞ = 列表（如 Array＜Item＞）\n• Object = 对象/组合信息',
  onEnter: '用户进入这个页面时，自动执行什么操作？\n比如打开页面时自动加载数据：fetchItems()',
  onLeave: '用户离开这个页面时，自动执行什么操作？\n比如离开时清空缓存：clearCache()',
  actionType: '动作是谁发起的：\n• 用户动作 = 用户主动点击、输入等触发的\n• 系统动作 = 程序自动执行的（如定时刷新、后台同步）',
  trigger: '什么事件会触发这个动作？\n比如：点击登录按钮、页面加载完成、收到推送消息',
  api: '这个动作需要请求哪个接口？\n格式：请求方式 + 接口地址\n比如：POST /api/login、GET /api/users',
  success: '动作执行成功后会发生什么？\n比如：登录成功 → 跳转到首页',
  failure: '动作执行失败后会发生什么？\n比如：登录失败 → 显示错误提示',
  dataShape: '这个数据节点的存在形式：\n• 数据实体 = 一张"表"，如用户表、商品表\n• 状态仓库 = 页面上临时存的数据（如购物车）\n• API接口 = 从服务器获取的数据',
  fields: '这个数据包含哪些具体信息项？\n字段名是信息项的名字，类型是它的数据格式。\n比如：字段名 "price"，类型 "number"；\n字段名 "name"，类型 "string"',
  fieldName: '这个信息项叫什么名字？\n比如：username、price、avatar、createdAt',
  fieldType: '这个信息项是什么格式的数据：\n• string = 文字（如 "你好"）\n• number = 数字（如 99.9）\n• boolean = 是/否（true 或 false）\n• Array = 列表（如 [1, 2, 3]）\n• Object = 对象/组合（如 {name: "张三"}）\n• Date = 日期时间（如 2025-01-01）\n• any = 不确定类型',
  dataSource: '这些数据从哪里来？\n比如：localStorage（浏览器本地存储）、\nAPI（从服务器获取）、\nVuex/Pinia（状态管理仓库）',
  condition: '判断条件，满足就走"是"分支，不满足就走"否"分支。\n比如：isLoggedIn === true、age >= 18、items.length > 0',
  trueLabel: '条件满足时，这条分支标注什么？\n比如：已登录、成年、有数据',
  falseLabel: '条件不满足时，这条分支标注什么？\n比如：未登录、未成年、无数据',
  edgeType: '这条连线代表什么关系：\n• 页面导航 = 从一个页面跳到另一个页面\n• 数据流 = 数据从一个地方传到另一个地方\n• 事件触发 = 某个事件触发了某个操作',
  edgeTrigger: '是什么操作触发了这条连线上的跳转？\n比如：点击登录按钮、选择某个选项',
  edgeParams: '跳转时需要把什么信息带过去？\n比如：userId、orderId、搜索关键词',
}

function InfoTip({ tipKey }) {
  const [show, setShow] = useState(false)
  const ref = useRef(null)
  const timerRef = useRef(null)
  const [pos, setPos] = useState({ left: 0, top: 0 })

  const handleEnter = () => {
    clearTimeout(timerRef.current)
    if (ref.current) {
      const r = ref.current.getBoundingClientRect()
      setPos({
        left: Math.max(4, Math.min(r.left, window.innerWidth - 260)),
        top: r.bottom + 8,
      })
    }
    setShow(true)
  }

  const handleLeave = () => {
    timerRef.current = setTimeout(() => setShow(false), 150)
  }

  useEffect(() => {
    return () => clearTimeout(timerRef.current)
  }, [])

  const text = INFO_TIPS[tipKey]
  if (!text) return null

  const popup = show ? (
    <span
      className="info-tip-popup"
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      style={{ left: pos.left, top: pos.top }}
    >
      {text.split('\n').map((line, i) => (
        <span key={i}>{line}<br /></span>
      ))}
    </span>
  ) : null

  return (
    <span
      className="info-tip"
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      ref={ref}
    >
      <svg width="13" height="13" viewBox="0 0 16 16" fill="none" style={{ verticalAlign: 'middle', cursor: 'help' }}>
        <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5" fill="none" />
        <path d="M8 4.5V5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M8 7v4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      {createPortal(popup, document.body)}
    </span>
  )
}

function FieldEditor({ fields, onChange }) {
  const addField = () => {
    onChange([...fields, { name: '', type: 'string' }])
  }
  const updateField = (i, key, val) => {
    const updated = [...fields]
    updated[i] = { ...updated[i], [key]: val }
    onChange(updated)
  }
  const removeField = (i) => {
    onChange(fields.filter((_, idx) => idx !== i))
  }

  return (
    <div className="field-editor">
      {fields.map((f, i) => (
        <div key={i} className="field-editor-row">
          <input
            value={f.name}
            onChange={(e) => updateField(i, 'name', e.target.value)}
            placeholder="字段名 (如 price)"
            className="props-input small"
          />
          <select
            value={f.type}
            onChange={(e) => updateField(i, 'type', e.target.value)}
            className="props-select small"
          >
            {FIELD_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
          <button className="btn-icon danger" onClick={() => removeField(i)}>×</button>
        </div>
      ))}
      <button className="btn-add" onClick={addField}>+ 添加字段</button>
    </div>
  )
}

function ChipsEditor({ chips, onChange }) {
  const [input, setInput] = useState('')

  const add = () => {
    const val = input.trim()
    if (val && !chips.includes(val)) {
      onChange([...chips, val])
      setInput('')
    }
  }

  const remove = (i) => {
    onChange(chips.filter((_, idx) => idx !== i))
  }

  return (
    <div className="chips-editor">
      <div className="chips-list">
        {chips.map((c, i) => (
          <span key={i} className="editable-chip">
            {c}
            <button onClick={() => remove(i)}>×</button>
          </span>
        ))}
      </div>
      <div className="chip-input-row">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && add()}
          placeholder="输入组件名回车添加"
          className="props-input small"
        />
        <button className="btn-add" onClick={add}>+</button>
      </div>
    </div>
  )
}

function StateEditor({ state, onChange }) {
  const [key, setKey] = useState('')
  const [val, setVal] = useState('')

  const add = () => {
    if (key.trim()) {
      onChange({ ...state, [key.trim()]: val.trim() })
      setKey('')
      setVal('')
    }
  }

  const remove = (k) => {
    const updated = { ...state }
    delete updated[k]
    onChange(updated)
  }

  return (
    <div className="state-editor">
      {Object.entries(state || {}).map(([k, v]) => (
        <div key={k} className="state-row">
          <code className="state-key">{k}</code>
          <span className="state-colon">:</span>
          <code className="state-val">{v}</code>
          <button className="btn-icon danger" onClick={() => remove(k)}>×</button>
        </div>
      ))}
      <div className="state-input-row">
        <input value={key} onChange={(e) => setKey(e.target.value)} placeholder="名字 (如 username)" className="props-input small" />
        <input value={val} onChange={(e) => setVal(e.target.value)} placeholder="类型 (如 string)" className="props-input small" />
        <button className="btn-add" onClick={add}>+</button>
      </div>
    </div>
  )
}

export default function PropertyPanel({ selectedNode, selectedEdge, onUpdateNode, onUpdateEdge, nodes }) {
  if (!selectedNode && !selectedEdge) {
    return (
      <div className="property-panel">
        <div className="panel-empty">
          <div className="panel-empty-icon">🎯</div>
          <p>选择节点或连线查看/编辑属性</p>
        </div>
      </div>
    )
  }

  if (selectedEdge) {
    const d = selectedEdge.data || {}
    const edgeTypes = [
      { value: 'navigation', label: '页面导航' },
      { value: 'dataFlow', label: '数据流' },
      { value: 'trigger', label: '事件触发' },
    ]
    const srcNode = nodes.find(n => n.id === selectedEdge.source)
    const tgtNode = nodes.find(n => n.id === selectedEdge.target)

    return (
      <div className="property-panel">
        <div className="panel-header">
          <h3>🔗 连线属性</h3>
        </div>
        <div className="panel-body">
          <div className="prop-group">
            <label>连线类型 <InfoTip tipKey="edgeType" /></label>
            <select
              value={selectedEdge.type || 'navigation'}
              onChange={(e) => onUpdateEdge(selectedEdge.id, 'type', e.target.value)}
              className="props-select"
            >
              {edgeTypes.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </div>
          <div className="prop-group">
            <label>来源</label>
            <span className="prop-readonly">{srcNode?.data?.label || selectedEdge.source}</span>
          </div>
          <div className="prop-group">
            <label>目标</label>
            <span className="prop-readonly">{tgtNode?.data?.label || selectedEdge.target}</span>
          </div>
          <div className="prop-group">
            <label>标签</label>
            <input
              value={d.label || ''}
              onChange={(e) => onUpdateEdge(selectedEdge.id, 'label', e.target.value)}
              className="props-input"
              placeholder="连线标签"
            />
          </div>
          <div className="prop-group">
            <label>触发动作 <InfoTip tipKey="edgeTrigger" /></label>
            <input
              value={d.trigger || ''}
              onChange={(e) => onUpdateEdge(selectedEdge.id, 'trigger', e.target.value)}
              className="props-input"
              placeholder="如: 点击登录按钮"
            />
          </div>
          <div className="prop-group">
            <label>传递参数 <InfoTip tipKey="edgeParams" /></label>
            <input
              value={d.params || d.payload || ''}
              onChange={(e) => onUpdateEdge(selectedEdge.id, 'params', e.target.value)}
              className="props-input"
              placeholder="如: userId"
            />
          </div>
        </div>
      </div>
    )
  }

  const node = selectedNode
  const d = node.data || {}
  const typeColors = { page: '#3B82F6', action: '#10B981', data: '#F59E0B', condition: '#8B5CF6' }
  const typeLabels = { page: '📱 页面', action: '⚡ 动作', data: '🗄️ 数据', condition: '🔀 条件' }

  const update = (key, value) => {
    onUpdateNode(node.id, { [key]: value })
  }

  return (
    <div className="property-panel">
      <div className="panel-header" style={{ borderBottomColor: typeColors[node.type] }}>
        <h3>{typeLabels[node.type] || '节点'}属性</h3>
        <span className="node-id-badge">{node.id}</span>
      </div>
      <div className="panel-body">
        <div className="prop-group">
          <label>名称</label>
          <input
            value={d.label || ''}
            onChange={(e) => update('label', e.target.value)}
            className="props-input"
            placeholder="节点名称"
          />
        </div>
        <div className="prop-group">
          <label>描述</label>
          <textarea
            value={d.description || ''}
            onChange={(e) => update('description', e.target.value)}
            className="props-textarea"
            placeholder="节点描述"
            rows={2}
          />
        </div>

        {node.type === 'page' && (
          <>
            <div className="prop-group">
              <label>页面组件 <InfoTip tipKey="components" /></label>
              <ChipsEditor chips={d.components || []} onChange={(v) => update('components', v)} />
            </div>
            <div className="prop-group">
              <label>页面状态 <InfoTip tipKey="state" /></label>
              <StateEditor state={d.state || {}} onChange={(v) => update('state', v)} />
            </div>
            <div className="prop-group">
              <label>进入动作 <InfoTip tipKey="onEnter" /></label>
              <input
                value={d.onEnter || ''}
                onChange={(e) => update('onEnter', e.target.value)}
                className="props-input"
                placeholder="如: fetchItems()"
              />
            </div>
            <div className="prop-group">
              <label>离开动作 <InfoTip tipKey="onLeave" /></label>
              <input
                value={d.onLeave || ''}
                onChange={(e) => update('onLeave', e.target.value)}
                className="props-input"
                placeholder="如: clearCache()"
              />
            </div>
          </>
        )}

        {node.type === 'action' && (
          <>
            <div className="prop-group">
              <label>动作类型 <InfoTip tipKey="actionType" /></label>
              <select
                value={d.type || 'user'}
                onChange={(e) => update('type', e.target.value)}
                className="props-select"
              >
                <option value="user">用户动作</option>
                <option value="system">系统动作</option>
              </select>
            </div>
            <div className="prop-group">
              <label>触发条件 <InfoTip tipKey="trigger" /></label>
              <input
                value={d.trigger || ''}
                onChange={(e) => update('trigger', e.target.value)}
                className="props-input"
                placeholder="如: 点击提交按钮"
              />
            </div>
            <div className="prop-group">
              <label>API调用 <InfoTip tipKey="api" /></label>
              <input
                value={d.api || ''}
                onChange={(e) => update('api', e.target.value)}
                className="props-input"
                placeholder="如: POST /api/login"
              />
            </div>
            <div className="prop-group">
              <label>成功结果 <InfoTip tipKey="success" /></label>
              <input
                value={d.success || ''}
                onChange={(e) => update('success', e.target.value)}
                className="props-input"
                placeholder="登录成功"
              />
            </div>
            <div className="prop-group">
              <label>失败结果 <InfoTip tipKey="failure" /></label>
              <input
                value={d.failure || ''}
                onChange={(e) => update('failure', e.target.value)}
                className="props-input"
                placeholder="登录失败"
              />
            </div>
          </>
        )}

        {node.type === 'data' && (
          <>
            <div className="prop-group">
              <label>数据形态 <InfoTip tipKey="dataShape" /></label>
              <select
                value={d.shape || 'entity'}
                onChange={(e) => update('shape', e.target.value)}
                className="props-select"
              >
                <option value="entity">数据实体</option>
                <option value="store">状态仓库</option>
                <option value="api">API接口</option>
              </select>
            </div>
            <div className="prop-group">
              <label>数据字段 <InfoTip tipKey="fields" /></label>
              <FieldEditor fields={d.fields || []} onChange={(v) => update('fields', v)} />
            </div>
            <div className="prop-group">
              <label>数据来源 <InfoTip tipKey="dataSource" /></label>
              <input
                value={d.source || ''}
                onChange={(e) => update('source', e.target.value)}
                className="props-input"
                placeholder="如: localStorage / API"
              />
            </div>
          </>
        )}

        {node.type === 'condition' && (
          <>
            <div className="prop-group">
              <label>条件表达式 <InfoTip tipKey="condition" /></label>
              <input
                value={d.condition || ''}
                onChange={(e) => update('condition', e.target.value)}
                className="props-input mono"
                placeholder="如: authStore.token !== null"
              />
            </div>
            <div className="prop-group">
              <label>真分支标签 <InfoTip tipKey="trueLabel" /></label>
              <input
                value={d.trueLabel || ''}
                onChange={(e) => update('trueLabel', e.target.value)}
                className="props-input"
                placeholder="如: 已登录"
              />
            </div>
            <div className="prop-group">
              <label>假分支标签 <InfoTip tipKey="falseLabel" /></label>
              <input
                value={d.falseLabel || ''}
                onChange={(e) => update('falseLabel', e.target.value)}
                className="props-input"
                placeholder="如: 未登录"
              />
            </div>
          </>
        )}
      </div>
    </div>
  )
}
