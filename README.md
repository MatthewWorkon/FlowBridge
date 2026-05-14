<div align="center">

# 🌉 FlowBridge · 逻辑桥

**AI 时代的交互逻辑原型工具**

可视化地定义页面、组件、数据、条件之间的交互逻辑，<br>
并一键导出为 Mermaid / Markdown / JSON / Sequence Diagram。

[English](#english) · [中文](#中文)

</div>

---

## 中文

### 逻辑桥是什么？

逻辑桥是一个**轻量级、零依赖**的交互逻辑可视化原型工具。它不是画 UI 的工具，而是用来定义「谁在什么时候做什么、跳到哪里、传什么数据」——在写代码之前，先把交互逻辑画清楚。

适合：
- 产品经理：快速画出用户交互流程
- 前端工程师：在开发前理清跳转、数据流、事件触发关系
- UI/UX 设计师：像 Figma 交互模式一样，定义组件级别的跳转关系
- AI 辅助开发：输出结构化文本，直接喂给 AI 生成代码

### ✨ 核心特性

#### 四种节点类型

| 节点 | 用途 | 属性 |
|------|------|------|
| 📱 **页面** | 表示一个页面/屏幕 | 组件列表、页面状态、进入/离开动作 |
| ⚡ **动作** | 表示一个操作/事件 | 触发条件、API 调用、成功/失败结果 |
| 🗄️ **数据** | 表示数据实体/状态 | 字段定义、数据形态、数据来源 |
| 🔀 **条件** | 表示判断分支 | 条件表达式、真/假分支标签 |

#### 三种连线类型

| 连线 | 含义 | 样式 |
|------|------|------|
| **页面导航** | 从一个页面跳到另一个页面 | 实线 → |
| **数据流** | 数据从一个地方传到另一个地方 | 虚线 ⇢ |
| **事件触发** | 某个事件触发了某个操作 | 粗虚线 ⇒ |

#### 📱 组件级交互（Figma 交互模式）

页面内的每个组件都是独立的交互单元：

- **右侧输出端口** ● — 从组件拖线到其他页面/节点，表示"点击这个组件跳转"
- **左侧输入端口** ○ — 其他节点连线进来，表示"从别的地方导航到这个组件"
- 点击选中组件，在属性面板编辑交互描述
- 组件级连线在所有导出格式中均有体现

#### 🔍 画布操作

- **拖拽左侧节点**到画布创建
- **从端口拖出**连线，松开在目标端口上完成连接
- **滚轮缩放**画布，**空白拖拽**平移
- 底部左侧缩放控制栏（−/+/百分比/适应画布）
- 底部右侧小地图，可点击跳转、拖拽平移

#### 📋 四种导出格式

| 格式 | 用途 |
|------|------|
| **Mermaid 流程图** | 嵌入 GitHub/Notion 等支持 Mermaid 的平台 |
| **Mermaid 序列图** | 以时序方式展示用户与页面/动作的交互 |
| **Markdown 文档** | 完整的产品交互逻辑文档，含组件级连线描述 |
| **JSON Schema** | 结构化数据，可用于程序化处理或再次导入 |

#### 💡 InfoTip 提示体系

所有属性标签旁都有 ℹ️ 悬浮提示，用大白话 + 例子解释专业术语，零基础也能理解「状态」「数据流」「事件触发」等概念。

### 🚀 快速开始

#### 方式一：零依赖，打开即用

```bash
# 直接用浏览器打开
open Main/index.html
```

无需安装任何依赖、无需构建、无需服务器。一个 HTML 文件包含所有 CSS + JS，双击即可运行。

#### 方式二：React 开发版

```bash
cd Main
npm install
npm run dev
# 浏览器自动打开 http://localhost:3000
```

React 版使用 @xyflow/react + Vite，支持热更新开发。

### 📁 项目结构

```
FlowBridge/
├── Main/                           ← 核心代码
│   ├── index.html                  ← 零依赖单文件版本（所有 CSS + JS 内联）
│   ├── package.json                ← React 版依赖
│   ├── vite.config.js              ← Vite 配置
│   └── src/                        ← React 版源码
│       ├── App.jsx                 ← 主布局
│       ├── App.css                 ← 全局样式
│       ├── main.jsx                ← 入口
│       ├── components/
│       │   ├── CustomNodes.jsx      ← 自定义节点（含组件块 + 分支端口）
│       │   ├── FlowCanvas.jsx       ← 画布（ReactFlow + Controls + MiniMap）
│       │   ├── NodePalette.jsx      ← 左侧节点面板
│       │   ├── PropertyPanel.jsx    ← 右侧属性面板（含 InfoTip）
│       │   └── CodePanel.jsx        ← 底部代码面板
│       └── utils/
│           ├── nodeFactory.js       ← 节点/边工厂
│           └── converters.js        ← 导入/导出转换器
│
├── Backup/                         ← 历史版本散文件
└── LogFils/                        ← 版本归档 (.tar.gz)
```

### 🎯 使用场景示例

#### 典型登录流程

```
首页 📱                    登录页 📱               验证用户 ⚡
├─ 导航栏 ●────────────────→                       │
│  (点击跳转登录)                                   │
├─ 内容列表                   ├─ 用户名输入          ├─ API: POST /api/auth/login
├─ 底部 Tab                   ├─ 密码输入            ├─ 成功 → 主页
                              └─ 登录按钮 ●──────→   └─ 失败 → 登录页
                                 (提交表单)
```

在逻辑桥中：
1. 拖入「页面」节点，命名为"首页"，添加组件"导航栏"、"内容列表"
2. 拖入「页面」节点，命名为"登录页"，添加组件"登录按钮"
3. 拖入「动作」节点，命名为"验证用户"，填写 API 和结果
4. 从"导航栏"的右侧端口拖线到"登录页"，表示点击导航栏跳转
5. 从"登录按钮"的右侧端口拖线到"验证用户"，表示提交表单
6. 一键导出 Mermaid / Markdown / JSON

### 🛠️ 技术架构

| 特性 | 单文件版 (index.html) | React 版 (src/) |
|------|----------------------|-----------------|
| 画布引擎 | 原生 SVG + HTML + CSS ViewBox | @xyflow/react (ReactFlow) |
| 缩放/平移 | SVG viewBox + CSS transform | ReactFlow 内置 |
| 小地图 | Canvas 2D 渲染 | ReactFlow MiniMap |
| 属性面板 | innerHTML 动态渲染 | React JSX 组件 |
| InfoTip | window.showGlobalTip() + position:fixed | React Portal |
| 布局 | 手写拓扑排序 | @dagrejs/dagre |
| 依赖 | **零** | React + @xyflow/react + Vite |

### 🎨 组件级连线的数据结构

```json
{
  "id": "e1",
  "source": "page-home",
  "target": "page-login",
  "type": "navigation",
  "sourcePort": "comp-0",
  "data": {
    "trigger": "点击导航栏"
  }
}
```

- `sourcePort: "comp-0"` → 来源是首页的第 0 个组件（导航栏）
- `targetPort: "compIn-2"` → 目标是登录页的第 2 个组件（登录按钮）
- 不填 port 即为页面级连线

### 📝 导出示例

#### Mermaid

```mermaid
flowchart TD
    Home["📱 首页"]
    Home_c0["导航栏"]
    Login["📱 登录页"]
    Login_c2["登录按钮"]
    Auth["⚡ 验证用户"]
    Home_c0 -->|点击跳转| Login
    Login_c2 ==>|提交表单| Auth
```

#### Markdown（节选）

```markdown
## 页面清单

### 📱 首页

**组件:**
- **导航栏** — 点击跳转
  - → 登录页 (点击导航栏)
- **内容列表** — 选择项目查看详情

### 📱 登录页

**组件:**
- **登录按钮** — 点击提交登录
  - → 验证用户 (提交表单)
```

### 🤝 贡献

欢迎提交 Issue 和 Pull Request！

### 📄 License

MIT

---

<a id="english"></a>

## English

### What is FlowBridge?

FlowBridge is a **lightweight, zero-dependency** visual prototyping tool for interaction logic. It's not a UI design tool — it's for defining "who does what, when, where they go, and what data they pass" — mapping out interaction logic clearly before writing a single line of code.

Who it's for:
- Product managers: quickly sketch user interaction flows
- Frontend engineers: clarify navigation, data flow, and event trigger relationships before development
- UI/UX designers: define component-level navigation (like Figma's interaction mode)
- AI-assisted development: output structured text to feed directly into AI code generation

### ✨ Core Features

#### Four Node Types

| Node | Purpose | Properties |
|------|---------|------------|
| 📱 **Page** | Represents a page/screen | Component list, page state, enter/leave actions |
| ⚡ **Action** | Represents an operation/event | Trigger condition, API call, success/failure results |
| 🗄️ **Data** | Represents a data entity/store | Field definitions, data shape, data source |
| 🔀 **Condition** | Represents a branching decision | Condition expression, true/false branch labels |

#### Three Edge Types

| Edge | Meaning | Style |
|------|---------|-------|
| **Navigation** | Navigate from one page to another | Solid → |
| **Data Flow** | Data passes from one place to another | Dashed ⇢ |
| **Trigger** | An event triggers an action | Bold dashed ⇒ |

#### 📱 Component-Level Interactions (Figma-style)

Every component inside a page is an independent interaction unit:

- **Right output port** ● — Drag from component to other pages/nodes, meaning "clicking this component navigates to..."
- **Left input port** ○ — Other nodes connect in, meaning "navigating to this component from elsewhere"
- Click to select a component and edit its interaction description in the property panel
- Component-level connections are reflected in all export formats

#### 🔍 Canvas Controls

- **Drag nodes** from the left palette onto the canvas
- **Drag from ports** to draw edges, release on a target port to connect
- **Scroll wheel** to zoom, **drag blank area** to pan
- Bottom-left zoom control bar (−/+/percentage/fit-to-view)
- Bottom-right minimap with click-to-jump and drag-to-pan

#### 📋 Four Export Formats

| Format | Purpose |
|--------|---------|
| **Mermaid Flowchart** | Embed in GitHub/Notion or any Mermaid-compatible platform |
| **Mermaid Sequence** | Show user-page-action interactions in timeline order |
| **Markdown Document** | Complete interaction logic document with component-level connection descriptions |
| **JSON Schema** | Structured data for programmatic processing or re-import |

#### 💡 InfoTip System

All property labels have ℹ️ hover tooltips that explain professional terminology in plain language with examples. Zero prior knowledge required.

### 🚀 Quick Start

#### Option 1: Zero Dependencies — Open and Go

```bash
# Open directly in browser
open Main/index.html
```

No dependencies, no build step, no server needed. A single HTML file with all CSS + JS inline. Double-click to run.

#### Option 2: React Development Version

```bash
cd Main
npm install
npm run dev
# Browser auto-opens http://localhost:3000
```

The React version uses @xyflow/react + Vite with hot-module replacement.

### 📁 Project Structure

```
FlowBridge/
├── Main/                           ← Core code
│   ├── index.html                  ← Zero-dependency single-file version
│   ├── package.json                ← React version dependencies
│   ├── vite.config.js              ← Vite config
│   └── src/                        ← React version source
│       ├── App.jsx                 ← Main layout
│       ├── App.css                 ← Global styles
│       ├── main.jsx                ← Entry point
│       ├── components/
│       │   ├── CustomNodes.jsx      ← Custom nodes (comp blocks + branch ports)
│       │   ├── FlowCanvas.jsx       ← Canvas (ReactFlow + Controls + MiniMap)
│       │   ├── NodePalette.jsx      ← Left node palette
│       │   ├── PropertyPanel.jsx    ← Right property panel (with InfoTip)
│       │   └── CodePanel.jsx        ← Bottom code panel
│       └── utils/
│           ├── nodeFactory.js       ← Node/edge factory
│           └── converters.js        ← Import/export converters
│
├── Backup/                         ← Historical version files
└── LogFils/                        ← Version archives (.tar.gz)
```

### 🎯 Usage Example: Login Flow

1. Drag in a **Page** node, name it "Home", add components "Navbar", "Content List"
2. Drag in a **Page** node, name it "Login", add components "Username Input", "Password Input", "Login Button"
3. Drag in an **Action** node, name it "Verify User", fill in API and results
4. Drag from "Navbar"'s right port → "Login" page → clicking navbar navigates to login
5. Drag from "Login Button"'s right port → "Verify User" → submitting form triggers verification
6. One-click export to Mermaid / Markdown / JSON

### 🛠️ Technical Architecture

| Feature | Single-file (index.html) | React (src/) |
|---------|-------------------------|---------------|
| Canvas engine | Native SVG + HTML + CSS ViewBox | @xyflow/react (ReactFlow) |
| Zoom/Pan | SVG viewBox + CSS transform | ReactFlow built-in |
| Minimap | Canvas 2D rendering | ReactFlow MiniMap |
| Property panel | innerHTML dynamic rendering | React JSX components |
| InfoTip | window.showGlobalTip() + position:fixed | React Portal |
| Layout | Hand-written topological sort | @dagrejs/dagre |
| Dependencies | **Zero** | React + @xyflow/react + Vite |

### 🎨 Component-Level Edge Data Structure

```json
{
  "id": "e1",
  "source": "page-home",
  "target": "page-login",
  "type": "navigation",
  "sourcePort": "comp-0",
  "data": {
    "trigger": "Click navbar"
  }
}
```

- `sourcePort: "comp-0"` → Originates from Home page's component #0 (Navbar)
- `targetPort: "compIn-2"` → Targets Login page's component #2 (Login Button)
- Omit port for page-level connections

### 📝 Export Examples

#### Mermaid

```mermaid
flowchart TD
    Home["📱 Home"]
    Home_c0["Navbar"]
    Login["📱 Login"]
    Login_c2["Login Button"]
    Auth["⚡ Verify User"]
    Home_c0 -->|Click navbar| Login
    Login_c2 ==>|Submit form| Auth
```

#### Markdown (excerpt)

```markdown
## Pages

### 📱 Home

**Components:**
- **Navbar** — Click to navigate
  - → Login (Click navbar)
- **Content List** — Select item to view details

### 📱 Login

**Components:**
- **Login Button** — Click to submit
  - → Verify User (Submit form)
```

### 🤝 Contributing

Issues and Pull Requests are welcome!

### 📄 License

MIT
