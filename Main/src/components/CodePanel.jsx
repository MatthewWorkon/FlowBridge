import { useState } from 'react'

const TABS = [
  { id: 'mermaid', label: 'Mermaid 流程图' },
  { id: 'sequence', label: '序列图' },
  { id: 'markdown', label: 'Markdown' },
  { id: 'json', label: 'JSON Schema' },
]

export default function CodePanel({
  mermaidFlow,
  mermaidSeq,
  markdown,
  jsonSchema,
  onImportMermaid,
  onImportJSON,
}) {
  const [activeTab, setActiveTab] = useState('mermaid')
  const [importText, setImportText] = useState('')
  const [showImport, setShowImport] = useState(false)
  const [importFormat, setImportFormat] = useState('mermaid')

  const getOutput = () => {
    switch (activeTab) {
      case 'mermaid': return mermaidFlow
      case 'sequence': return mermaidSeq
      case 'markdown': return markdown
      case 'json': return jsonSchema
      default: return ''
    }
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(getOutput())
  }

  const handleImport = () => {
    if (!importText.trim()) return
    if (importFormat === 'mermaid') {
      onImportMermaid(importText)
    } else {
      onImportJSON(importText)
    }
    setImportText('')
    setShowImport(false)
  }

  const loadDemo = () => {
    const demoMermaid = `flowchart TD
    Home["🖥️ 首页"] -->|点击登录| Login["🖥️ 登录页"]
    Login -->|提交表单| AuthAction["⚡ 验证用户"]
    AuthAction -->|验证成功| Dashboard["🖥️ 主页"]
    AuthAction -->|验证失败| Login
    Home -->|已登录| Dashboard
    Dashboard -->|查看列表| ItemList["🖥️ 列表页"]
    ItemList -->|选择项目| Detail["🖥️ 详情页"]
    Detail -->|编辑| EditAction["⚡ 保存修改"]
    EditAction -->|写入| ItemDB[("🗄️ 项目数据")]
    AuthAction -.->|存储Token| UserDB[("🗄️ 用户数据")]
    Dashboard -->|退出| LogoutAction["⚡ 退出登录"]
    LogoutAction -->|清除Token| Home`
    setImportText(demoMermaid)
    setImportFormat('mermaid')
    setShowImport(true)
  }

  return (
    <div className="code-panel">
      <div className="code-toolbar">
        <div className="code-tabs">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              className={`code-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="code-actions">
          <button className="btn-sm" onClick={loadDemo} title="加载示例">
            📋 示例
          </button>
          <button className="btn-sm" onClick={() => { setShowImport(true); setImportFormat('mermaid') }} title="导入Mermaid">
            ↙ 导入
          </button>
          <button className="btn-sm primary" onClick={handleCopy} title="复制">
            📋 复制
          </button>
        </div>
      </div>
      <div className="code-content">
        {showImport ? (
          <div className="import-area">
            <div className="import-header">
              <select
                value={importFormat}
                onChange={(e) => setImportFormat(e.target.value)}
                className="props-select small"
              >
                <option value="mermaid">Mermaid</option>
                <option value="json">JSON Schema</option>
              </select>
              <button className="btn-sm primary" onClick={handleImport}>确认导入</button>
              <button className="btn-sm" onClick={() => setShowImport(false)}>取消</button>
            </div>
            <textarea
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              className="code-textarea"
              placeholder={importFormat === 'mermaid'
                ? '粘贴 Mermaid 流程图代码...\n示例:\nflowchart TD\n    A[首页] -->|点击| B[登录]'
                : '粘贴 JSON Schema...\n{"pages":[...],"flows":[...]}'
              }
              rows={12}
              spellCheck={false}
            />
          </div>
        ) : (
          <pre className="code-output"><code>{getOutput()}</code></pre>
        )}
      </div>
    </div>
  )
}
