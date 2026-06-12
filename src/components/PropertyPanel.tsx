import {
  Layers,
  Sun,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  Trash2,
  Minus,
  Plus,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { useStore, PAPER_COLORS, type CutLine } from "@/store/useStore";
import { cn } from "@/lib/utils";

export default function PropertyPanel() {
  const rightPanelTab = useStore((s) => s.rightPanelTab);
  const setRightPanelTab = useStore((s) => s.setRightPanelTab);
  const papers = useStore((s) => s.papers);
  const selectedPaperId = useStore((s) => s.selectedPaperId);
  const updatePaper = useStore((s) => s.updatePaper);
  const removePaper = useStore((s) => s.removePaper);
  const reorderLayer = useStore((s) => s.reorderLayer);
  const updateCutLine = useStore((s) => s.updateCutLine);
  const removeCutLine = useStore((s) => s.removeCutLine);

  const selectedPaper = papers.find((p) => p.id === selectedPaperId);

  return (
    <div className="absolute right-4 top-4 bottom-4 z-10 w-80 bg-white/95 backdrop-blur-sm rounded-2xl shadow-xl border border-gray-100 flex flex-col overflow-hidden">
      <div className="flex border-b border-gray-100">
        <button
          onClick={() => setRightPanelTab("properties")}
          className={cn(
            "flex-1 px-4 py-3 text-sm font-medium transition-all flex items-center justify-center gap-2",
            rightPanelTab === "properties"
              ? "text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50/50"
              : "text-gray-500 hover:text-gray-700",
          )}
        >
          <Layers size={16} />
          属性
        </button>
        <button
          onClick={() => setRightPanelTab("light")}
          className={cn(
            "flex-1 px-4 py-3 text-sm font-medium transition-all flex items-center justify-center gap-2",
            rightPanelTab === "light"
              ? "text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50/50"
              : "text-gray-500 hover:text-gray-700",
          )}
        >
          <Sun size={16} />
          灯光
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {rightPanelTab === "properties" ? (
          selectedPaper ? (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={selectedPaper.name}
                    onChange={(e) =>
                      updatePaper(selectedPaper.id, { name: e.target.value })
                    }
                    className="font-semibold text-gray-900 bg-transparent border-b border-transparent hover:border-gray-200 focus:border-indigo-500 focus:outline-none transition-all w-40"
                  />
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() =>
                      updatePaper(selectedPaper.id, {
                        visible: !selectedPaper.visible,
                      })
                    }
                    className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition-colors"
                    title={selectedPaper.visible ? "隐藏" : "显示"}
                  >
                    {selectedPaper.visible ? <Eye size={16} /> : <EyeOff size={16} />}
                  </button>
                  <button
                    onClick={() =>
                      updatePaper(selectedPaper.id, {
                        locked: !selectedPaper.locked,
                      })
                    }
                    className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition-colors"
                    title={selectedPaper.locked ? "解锁" : "锁定"}
                  >
                    {selectedPaper.locked ? <Lock size={16} /> : <Unlock size={16} />}
                  </button>
                  <button
                    onClick={() => removePaper(selectedPaper.id)}
                    className="p-2 rounded-lg hover:bg-red-50 text-gray-500 hover:text-red-600 transition-colors"
                    title="删除"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <div className="bg-gradient-to-br from-gray-50 to-gray-100/50 rounded-xl p-4 space-y-4">
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  纸张颜色
                </h3>
                <div className="grid grid-cols-5 gap-2">
                  {PAPER_COLORS.map((color) => (
                    <button
                      key={color}
                      onClick={() =>
                        updatePaper(selectedPaper.id, { color })
                      }
                      className={cn(
                        "w-full aspect-square rounded-lg border-2 transition-all shadow-sm hover:scale-110 hover:shadow-md",
                        selectedPaper.color === color
                          ? "border-indigo-500 ring-2 ring-indigo-200 scale-110"
                          : "border-white/80",
                      )}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>

              {selectedPaper.shape === "square" ? (
                <div className="space-y-3">
                  <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    尺寸
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">宽度</label>
                      <input
                        type="range"
                        min="0.5"
                        max="4"
                        step="0.1"
                        value={selectedPaper.width}
                        onChange={(e) =>
                          updatePaper(selectedPaper.id, {
                            width: parseFloat(e.target.value),
                          })
                        }
                        className="w-full accent-indigo-600"
                      />
                      <div className="text-xs text-gray-500 text-right">
                        {selectedPaper.width.toFixed(1)}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">高度</label>
                      <input
                        type="range"
                        min="0.5"
                        max="4"
                        step="0.1"
                        value={selectedPaper.height}
                        onChange={(e) =>
                          updatePaper(selectedPaper.id, {
                            height: parseFloat(e.target.value),
                          })
                        }
                        className="w-full accent-indigo-600"
                      />
                      <div className="text-xs text-gray-500 text-right">
                        {selectedPaper.height.toFixed(1)}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    尺寸
                  </h3>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">半径</label>
                    <input
                      type="range"
                      min="0.3"
                      max="2.5"
                      step="0.1"
                      value={selectedPaper.radius}
                      onChange={(e) =>
                        updatePaper(selectedPaper.id, {
                          radius: parseFloat(e.target.value),
                        })
                      }
                      className="w-full accent-indigo-600"
                    />
                    <div className="text-xs text-gray-500 text-right">
                      {selectedPaper.radius.toFixed(1)}
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-3">
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  位置 & 旋转
                </h3>
                <div className="grid grid-cols-3 gap-2">
                  {(["X", "Y", "Z"] as const).map((axis, idx) => (
                    <div key={axis}>
                      <label className="block text-xs text-gray-500 mb-1">
                        {axis}
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        value={selectedPaper.position[idx].toFixed(2)}
                        onChange={(e) => {
                          const newPos = [...selectedPaper.position] as [
                            number,
                            number,
                            number,
                          ];
                          newPos[idx] = parseFloat(e.target.value) || 0;
                          updatePaper(selectedPaper.id, { position: newPos });
                        }}
                        className="w-full px-2 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                      />
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {(["RX", "RY", "RZ"] as const).map((axis, idx) => (
                    <div key={axis}>
                      <label className="block text-xs text-gray-500 mb-1">
                        {axis}
                      </label>
                      <input
                        type="number"
                        step="5"
                        value={
                          (
                            (selectedPaper.rotation[idx] * 180) /
                            Math.PI
                          ).toFixed(0)
                        }
                        onChange={(e) => {
                          const newRot = [...selectedPaper.rotation] as [
                            number,
                            number,
                            number,
                          ];
                          newRot[idx] =
                            ((parseFloat(e.target.value) || 0) * Math.PI) / 180;
                          updatePaper(selectedPaper.id, { rotation: newRot });
                        }}
                        className="w-full px-2 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    图层顺序
                  </h3>
                  <span className="text-xs px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded-full font-medium">
                    第 {selectedPaper.layerOrder + 1} 层
                  </span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => reorderLayer(selectedPaper.id, "bottom")}
                    className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm hover:bg-gray-50 transition-colors flex items-center justify-center gap-1"
                  >
                    <ChevronDown size={14} />
                    <ChevronDown size={14} className="-ml-2" />
                  </button>
                  <button
                    onClick={() => reorderLayer(selectedPaper.id, "down")}
                    className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm hover:bg-gray-50 transition-colors flex items-center justify-center gap-1"
                  >
                    <ChevronDown size={16} />
                    <span>下移</span>
                  </button>
                  <button
                    onClick={() => reorderLayer(selectedPaper.id, "up")}
                    className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm hover:bg-gray-50 transition-colors flex items-center justify-center gap-1"
                  >
                    <ChevronUp size={16} />
                    <span>上移</span>
                  </button>
                  <button
                    onClick={() => reorderLayer(selectedPaper.id, "top")}
                    className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm hover:bg-gray-50 transition-colors flex items-center justify-center gap-1"
                  >
                    <ChevronUp size={14} />
                    <ChevronUp size={14} className="-ml-2" />
                  </button>
                </div>
              </div>

              {selectedPaper.cutLines.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    切割线 & 折叠 ({selectedPaper.cutLines.length})
                  </h3>
                  <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                    {selectedPaper.cutLines.map((cutLine, index) => (
                      <CutLineEditor
                        key={cutLine.id}
                        cutLine={cutLine}
                        index={index}
                        paperId={selectedPaper.id}
                        updateCutLine={updateCutLine}
                        removeCutLine={removeCutLine}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-6">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center mb-4">
                <Layers size={36} className="text-gray-400" />
              </div>
              <h3 className="font-semibold text-gray-700 mb-1">未选择纸片</h3>
              <p className="text-sm text-gray-500 mb-4">
                点击场景中的纸片进行编辑，或使用左侧工具栏添加新纸片
              </p>
              <div className="w-full max-w-xs space-y-2 text-left">
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                  <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-sm">
                    1
                  </div>
                  <div className="text-xs text-gray-600">
                    <div className="font-medium">添加纸片</div>
                    <div>使用工具栏的方形/圆形按钮</div>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                  <div className="w-8 h-8 rounded-lg bg-purple-100 text-purple-600 flex items-center justify-center font-bold text-sm">
                    2
                  </div>
                  <div className="text-xs text-gray-600">
                    <div className="font-medium">添加切割线</div>
                    <div>选择切割工具并在纸片上绘制</div>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                  <div className="w-8 h-8 rounded-lg bg-pink-100 text-pink-600 flex items-center justify-center font-bold text-sm">
                    3
                  </div>
                  <div className="text-xs text-gray-600">
                    <div className="font-medium">调整折叠角度</div>
                    <div>在属性面板中调整切割线参数</div>
                  </div>
                </div>
              </div>
            </div>
          )
        ) : (
          <LightPanel />
        )}
      </div>
    </div>
  );
}

function CutLineEditor({
  cutLine,
  index,
  paperId,
  updateCutLine,
  removeCutLine,
}: {
  cutLine: CutLine;
  index: number;
  paperId: string;
  updateCutLine: (paperId: string, lineId: string, updates: Partial<CutLine>) => void;
  removeCutLine: (paperId: string, lineId: string) => void;
}) {
  return (
    <div className="bg-gradient-to-br from-red-50/80 to-orange-50/50 border border-red-100 rounded-xl p-3 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-red-700">
          切割线 {index + 1}
        </span>
        <button
          onClick={() => removeCutLine(paperId, cutLine.id)}
          className="p-1.5 rounded-lg hover:bg-red-100 text-red-500 hover:text-red-700 transition-colors"
        >
          <Minus size={14} />
        </button>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="text-xs text-gray-600">折叠角度</label>
          <span className="text-xs font-medium text-indigo-600">
            {cutLine.foldAngle.toFixed(0)}°
          </span>
        </div>
        <input
          type="range"
          min="-180"
          max="180"
          step="1"
          value={cutLine.foldAngle}
          onChange={(e) =>
            updateCutLine(paperId, cutLine.id, {
              foldAngle: parseFloat(e.target.value),
            })
          }
          className="w-full accent-red-500"
        />
      </div>

      <div className="flex gap-2">
        <button
          onClick={() =>
            updateCutLine(paperId, cutLine.id, { foldDirection: "up" })
          }
          className={cn(
            "flex-1 px-2 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center justify-center gap-1",
            cutLine.foldDirection === "up"
              ? "bg-red-500 text-white shadow-sm"
              : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50",
          )}
        >
          <ChevronUp size={12} />
          向上折
        </button>
        <button
          onClick={() =>
            updateCutLine(paperId, cutLine.id, { foldDirection: "down" })
          }
          className={cn(
            "flex-1 px-2 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center justify-center gap-1",
            cutLine.foldDirection === "down"
              ? "bg-red-500 text-white shadow-sm"
              : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50",
          )}
        >
          <ChevronDown size={12} />
          向下折
        </button>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() =>
            updateCutLine(paperId, cutLine.id, { bendMode: "fold" })
          }
          className={cn(
            "flex-1 px-2 py-1.5 rounded-lg text-xs font-medium transition-all",
            cutLine.bendMode === "fold"
              ? "bg-indigo-500 text-white shadow-sm"
              : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50",
          )}
        >
          硬折
        </button>
        <button
          onClick={() =>
            updateCutLine(paperId, cutLine.id, { bendMode: "bend" })
          }
          className={cn(
            "flex-1 px-2 py-1.5 rounded-lg text-xs font-medium transition-all",
            cutLine.bendMode === "bend"
              ? "bg-indigo-500 text-white shadow-sm"
              : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50",
          )}
        >
          软弯曲
        </button>
      </div>

      {cutLine.bendMode === "bend" && (
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs text-gray-600">弯曲半径</label>
            <span className="text-xs font-medium text-indigo-600">
              {cutLine.bendRadius.toFixed(1)}
            </span>
          </div>
          <input
            type="range"
            min="0.1"
            max="5"
            step="0.1"
            value={cutLine.bendRadius}
            onChange={(e) =>
              updateCutLine(paperId, cutLine.id, {
                bendRadius: parseFloat(e.target.value),
              })
            }
            className="w-full accent-indigo-500"
          />
        </div>
      )}
    </div>
  );
}

function LightPanel() {
  const lightConfig = useStore((s) => s.lightConfig);
  const updateLight = useStore((s) => s.updateLight);

  const presets = [
    {
      key: "warm",
      label: "暖色",
      config: {
        ambient: { intensity: 0.4, color: "#fff5e6" },
        mainLight: {
          position: [5, 8, 5] as [number, number, number],
          intensity: 1.2,
          color: "#ffeedd",
        },
        fillLight: {
          position: [-4, 3, -2] as [number, number, number],
          intensity: 0.4,
          color: "#cce0ff",
        },
        rimLight: {
          position: [0, 2, -6] as [number, number, number],
          intensity: 0.3,
          color: "#ffe8cc",
        },
      },
    },
    {
      key: "cool",
      label: "冷色",
      config: {
        ambient: { intensity: 0.35, color: "#e8f0ff" },
        mainLight: {
          position: [5, 8, 5] as [number, number, number],
          intensity: 1.0,
          color: "#ddeeff",
        },
        fillLight: {
          position: [-4, 3, -2] as [number, number, number],
          intensity: 0.5,
          color: "#c5d0ff",
        },
        rimLight: {
          position: [0, 2, -6] as [number, number, number],
          intensity: 0.35,
          color: "#a0c0ff",
        },
      },
    },
    {
      key: "gallery",
      label: "画廊",
      config: {
        ambient: { intensity: 0.25, color: "#f5f5f5" },
        mainLight: {
          position: [0, 10, 0] as [number, number, number],
          intensity: 1.5,
          color: "#ffffff",
        },
        fillLight: {
          position: [-6, 4, -4] as [number, number, number],
          intensity: 0.6,
          color: "#eeeeee",
        },
        rimLight: {
          position: [6, 4, -4] as [number, number, number],
          intensity: 0.6,
          color: "#eeeeee",
        },
      },
    },
  ];

  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
          灯光预设
        </h3>
        <div className="grid grid-cols-3 gap-2">
          {presets.map((preset) => (
            <button
              key={preset.key}
              onClick={() =>
                updateLight({
                  ...preset.config,
                  preset: preset.key as "warm" | "cool" | "gallery",
                })
              }
              className={cn(
                "px-3 py-2 rounded-xl text-sm font-medium transition-all border",
                lightConfig.preset === preset.key
                  ? "bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-500/25"
                  : "bg-white text-gray-700 border-gray-200 hover:border-indigo-300 hover:bg-indigo-50/50",
              )}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-gradient-to-br from-amber-50 to-orange-50/50 rounded-xl p-4 space-y-3 border border-amber-100">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-amber-400 shadow-lg shadow-amber-400/50" />
          <h3 className="font-medium text-amber-900">主光源</h3>
        </div>
        <div className="space-y-2">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs text-amber-800/80">强度</label>
              <span className="text-xs font-medium text-amber-700">
                {lightConfig.mainLight.intensity.toFixed(2)}
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="3"
              step="0.05"
              value={lightConfig.mainLight.intensity}
              onChange={(e) =>
                updateLight({
                  mainLight: {
                    ...lightConfig.mainLight,
                    intensity: parseFloat(e.target.value),
                  },
                })
              }
              className="w-full accent-amber-500"
            />
          </div>
          <div className="grid grid-cols-3 gap-2">
            {(["X", "Y", "Z"] as const).map((axis, idx) => (
              <div key={axis}>
                <label className="block text-xs text-amber-800/60 mb-1">
                  {axis}
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={lightConfig.mainLight.position[idx].toFixed(1)}
                  onChange={(e) => {
                    const pos = [...lightConfig.mainLight.position] as [
                      number,
                      number,
                      number,
                    ];
                    pos[idx] = parseFloat(e.target.value) || 0;
                    updateLight({
                      mainLight: { ...lightConfig.mainLight, position: pos },
                    });
                  }}
                  className="w-full px-2 py-1 border border-amber-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-400/20 focus:border-amber-400"
                />
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <label className="text-xs text-amber-800/80">颜色</label>
            <input
              type="color"
              value={lightConfig.mainLight.color}
              onChange={(e) =>
                updateLight({
                  mainLight: { ...lightConfig.mainLight, color: e.target.value },
                })
              }
              className="w-8 h-8 rounded-lg border border-amber-200 cursor-pointer"
            />
            <span className="text-xs text-amber-800/60">
              {lightConfig.mainLight.color}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <label className="text-xs text-amber-800/80">投射阴影</label>
            <button
              onClick={() =>
                updateLight({
                  mainLight: {
                    ...lightConfig.mainLight,
                    castShadow: !lightConfig.mainLight.castShadow,
                  },
                })
              }
              className={cn(
                "w-11 h-6 rounded-full transition-colors relative",
                lightConfig.mainLight.castShadow
                  ? "bg-amber-500"
                  : "bg-gray-200",
              )}
            >
              <span
                className={cn(
                  "absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform",
                  lightConfig.mainLight.castShadow
                    ? "translate-x-5"
                    : "translate-x-0.5",
                )}
              />
            </button>
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-br from-blue-50 to-indigo-50/50 rounded-xl p-4 space-y-3 border border-blue-100">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-blue-400 shadow-lg shadow-blue-400/50" />
          <h3 className="font-medium text-blue-900">补光</h3>
        </div>
        <div className="space-y-2">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs text-blue-800/80">强度</label>
              <span className="text-xs font-medium text-blue-700">
                {lightConfig.fillLight.intensity.toFixed(2)}
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="2"
              step="0.05"
              value={lightConfig.fillLight.intensity}
              onChange={(e) =>
                updateLight({
                  fillLight: {
                    ...lightConfig.fillLight,
                    intensity: parseFloat(e.target.value),
                  },
                })
              }
              className="w-full accent-blue-500"
            />
          </div>
          <div className="grid grid-cols-3 gap-2">
            {(["X", "Y", "Z"] as const).map((axis, idx) => (
              <div key={axis}>
                <label className="block text-xs text-blue-800/60 mb-1">
                  {axis}
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={lightConfig.fillLight.position[idx].toFixed(1)}
                  onChange={(e) => {
                    const pos = [...lightConfig.fillLight.position] as [
                      number,
                      number,
                      number,
                    ];
                    pos[idx] = parseFloat(e.target.value) || 0;
                    updateLight({
                      fillLight: { ...lightConfig.fillLight, position: pos },
                    });
                  }}
                  className="w-full px-2 py-1 border border-blue-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400/20 focus:border-blue-400"
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-br from-pink-50 to-rose-50/50 rounded-xl p-4 space-y-3 border border-pink-100">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-pink-400 shadow-lg shadow-pink-400/50" />
          <h3 className="font-medium text-pink-900">轮廓光</h3>
        </div>
        <div className="space-y-2">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs text-pink-800/80">强度</label>
              <span className="text-xs font-medium text-pink-700">
                {lightConfig.rimLight.intensity.toFixed(2)}
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="2"
              step="0.05"
              value={lightConfig.rimLight.intensity}
              onChange={(e) =>
                updateLight({
                  rimLight: {
                    ...lightConfig.rimLight,
                    intensity: parseFloat(e.target.value),
                  },
                })
              }
              className="w-full accent-pink-500"
            />
          </div>
          <div className="grid grid-cols-3 gap-2">
            {(["X", "Y", "Z"] as const).map((axis, idx) => (
              <div key={axis}>
                <label className="block text-xs text-pink-800/60 mb-1">
                  {axis}
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={lightConfig.rimLight.position[idx].toFixed(1)}
                  onChange={(e) => {
                    const pos = [...lightConfig.rimLight.position] as [
                      number,
                      number,
                      number,
                    ];
                    pos[idx] = parseFloat(e.target.value) || 0;
                    updateLight({
                      rimLight: { ...lightConfig.rimLight, position: pos },
                    });
                  }}
                  className="w-full px-2 py-1 border border-pink-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-pink-400/20 focus:border-pink-400"
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-br from-gray-50 to-slate-50/50 rounded-xl p-4 space-y-3 border border-gray-100">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-gray-400 shadow-lg shadow-gray-400/50" />
          <h3 className="font-medium text-gray-900">环境光</h3>
        </div>
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs text-gray-700/80">强度</label>
            <span className="text-xs font-medium text-gray-700">
              {lightConfig.ambient.intensity.toFixed(2)}
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={lightConfig.ambient.intensity}
            onChange={(e) =>
              updateLight({
                ambient: {
                  ...lightConfig.ambient,
                  intensity: parseFloat(e.target.value),
                },
              })
            }
            className="w-full accent-gray-500"
          />
        </div>
      </div>
    </div>
  );
}
