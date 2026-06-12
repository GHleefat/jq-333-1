## 1. 架构设计

```mermaid
flowchart TB
    subgraph 前端["前端 (React + Three.js)"]
        UI["UI层 (React Components)"]
        Store["状态管理 (Zustand)"]
        Renderer["3D渲染层 (R3F + Drei)"]
        PostFX["后处理 (@react-three/postprocessing)"]
    end

    UI --> Store
    Store --> Renderer
    Renderer --> PostFX
```

纯前端架构，无后端依赖。React负责UI面板，Zustand管理全局状态，Three.js（通过@react-three/fiber）负责3D渲染。

## 2. 技术说明

- 前端框架：React@18 + TypeScript
- 3D渲染：three + @react-three/fiber + @react-three/drei + @react-three/postprocessing
- 样式：Tailwind CSS@3
- 构建工具：Vite
- 状态管理：Zustand
- 图标：lucide-react
- 初始化工具：vite-init（react-ts模板）

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| / | 创作工作台（唯一页面，所有功能集成） |

## 4. 核心数据模型

### 4.1 纸片数据模型（PaperPiece）

```typescript
interface PaperPiece {
  id: string
  shape: 'square' | 'circle'
  color: string
  width: number
  height: number
  radius: number
  position: [number, number, number]
  rotation: [number, number, number]
  layerOrder: number
  visible: boolean
  locked: boolean
  cutLines: CutLine[]
  segments: PaperSegment[]
}

interface CutLine {
  id: string
  startPoint: [number, number]
  endPoint: [number, number]
}

interface PaperSegment {
  id: string
  parentPaperId: string
  vertices: [number, number][]
  foldAngle: number
  foldAxis: [number, number, number]
  foldDirection: 'up' | 'down'
  bendRadius: number
  bendMode: 'fold' | 'bend'
}
```

### 4.2 灯光数据模型

```typescript
interface LightConfig {
  ambient: {
    intensity: number
    color: string
  }
  mainLight: {
    position: [number, number, number]
    intensity: number
    color: string
    castShadow: boolean
    shadowSoftness: number
  }
  fillLight: {
    position: [number, number, number]
    intensity: number
    color: string
  }
  rimLight: {
    position: [number, number, number]
    intensity: number
    color: string
  }
  preset: 'warm' | 'cool' | 'gallery' | 'custom'
}
```

### 4.3 应用状态模型

```typescript
interface AppState {
  papers: PaperPiece[]
  selectedPaperId: string | null
  activeTool: 'select' | 'add' | 'cut' | 'fold' | 'delete'
  lightConfig: LightConfig
  addShape: (shape: 'square' | 'circle') => void
  removePaper: (id: string) => void
  updatePaper: (id: string, updates: Partial<PaperPiece>) => void
  selectPaper: (id: string | null) => void
  setActiveTool: (tool: AppState['activeTool']) => void
  addCutLine: (paperId: string, line: CutLine) => void
  updateSegment: (paperId: string, segmentId: string, updates: Partial<PaperSegment>) => void
  reorderLayer: (paperId: string, direction: 'up' | 'down' | 'top' | 'bottom') => void
  updateLight: (updates: Partial<LightConfig>) => void
}
```

## 5. 项目结构

```
src/
├── components/
│   ├── Canvas3D.tsx          # 3D画布主组件
│   ├── PaperMesh.tsx         # 纸片3D网格渲染
│   ├── Toolbar.tsx           # 左侧工具栏
│   ├── PropertiesPanel.tsx   # 右侧属性面板
│   ├── LayerPanel.tsx        # 底部图层面板
│   ├── LightPanel.tsx        # 灯光控制面板
│   ├── ColorPicker.tsx       # 颜色选择器
│   └── ExportDialog.tsx      # 导出对话框
├── hooks/
│   ├── usePaperOperations.ts # 纸片操作逻辑
│   └── useCutAndFold.ts      # 切割与折叠逻辑
├── store/
│   └── useStore.ts           # Zustand全局状态
├── utils/
│   ├── paperGeometry.ts      # 纸片几何计算
│   └── meshBuilder.ts        # 自定义网格构建
├── pages/
│   └── Workshop.tsx          # 创作工作台页面
├── App.tsx
└── main.tsx
```

## 6. 3D渲染技术方案

### 6.1 纸片渲染
- 使用自定义BufferGeometry动态构建纸片网格
- 双面渲染（DoubleSide），正面与背面使用不同明度
- 纸片边缘微透光效果通过自定义ShaderMaterial实现
- 切割线通过将纸片几何体分割为独立子网格实现

### 6.2 折叠与弯曲
- 折叠：沿切割线对子网格顶点做旋转变换
- 弯曲：沿切割线对子网格顶点做圆弧映射变换
- 实时更新顶点位置，通过useFrame在动画循环中插值

### 6.3 灯光与阴影
- PCFSoftShadowMap实现柔和阴影
- 三点布光：主光（DirectionalLight）+ 辅光（PointLight）+ 背光（SpotLight）
- 阴影柔和度通过调整shadow.mapSize和shadow.radius控制

### 6.4 后处理
- SSAO（屏幕空间环境光遮蔽）增强纸片层次感
- 轻微Bloom增添温暖光晕
- ToneMapping色调映射
