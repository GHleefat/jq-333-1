import {
  ChevronUp,
  ChevronDown,
  ChevronRight,
  Square,
  Circle,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Trash2,
} from "lucide-react";
import { useStore } from "@/store/useStore";
import { cn } from "@/lib/utils";

export default function LayerPanel() {
  const layerPanelOpen = useStore((s) => s.layerPanelOpen);
  const setLayerPanelOpen = useStore((s) => s.setLayerPanelOpen);
  const papers = useStore((s) => s.papers);
  const selectedPaperId = useStore((s) => s.selectedPaperId);
  const selectPaper = useStore((s) => s.selectPaper);
  const updatePaper = useStore((s) => s.updatePaper);
  const removePaper = useStore((s) => s.removePaper);
  const reorderLayer = useStore((s) => s.reorderLayer);

  const sortedPapers = [...papers].sort((a, b) => b.layerOrder - a.layerOrder);

  return (
    <div
      className={cn(
        "absolute left-4 top-4 z-10 transition-all duration-300 ease-out",
        layerPanelOpen ? "w-64" : "w-10",
      )}
    >
      {layerPanelOpen ? (
        <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-indigo-500" />
              <span className="font-semibold text-sm text-gray-800">
                图层
                <span className="ml-1.5 px-1.5 py-0.5 bg-gray-100 text-gray-500 rounded text-xs font-medium">
                  {papers.length}
                </span>
              </span>
            </div>
            <button
              onClick={() => setLayerPanelOpen(false)}
              className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition-colors"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          <div className="max-h-72 overflow-y-auto p-2 space-y-1">
            {sortedPapers.length === 0 ? (
              <div className="py-8 text-center">
                <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-gray-100 flex items-center justify-center">
                  <Square size={20} className="text-gray-400" />
                </div>
                <p className="text-xs text-gray-400">暂无图层</p>
                <p className="text-xs text-gray-400 mt-1">添加纸片以开始创作</p>
              </div>
            ) : (
              sortedPapers.map((paper, idx) => (
                <div
                  key={paper.id}
                  onClick={() => selectPaper(paper.id)}
                  className={cn(
                    "group flex items-center gap-2 p-2 rounded-xl cursor-pointer transition-all border",
                    selectedPaperId === paper.id
                      ? "bg-gradient-to-r from-indigo-50 to-indigo-100/50 border-indigo-200 shadow-sm"
                      : "bg-white/50 hover:bg-gray-50 border-transparent",
                  )}
                >
                  <div
                    className="w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center shadow-sm border border-white"
                    style={{ backgroundColor: paper.color }}
                  >
                    {paper.shape === "square" ? (
                      <Square size={14} className="text-gray-700/60" />
                    ) : (
                      <Circle size={14} className="text-gray-700/60" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div
                      className={cn(
                        "text-sm font-medium truncate",
                        !paper.visible && "text-gray-400 line-through",
                        selectedPaperId === paper.id
                          ? "text-indigo-700"
                          : "text-gray-700",
                      )}
                    >
                      {paper.name}
                    </div>
                    <div className="text-xs text-gray-400">
                      第 {sortedPapers.length - idx} 层
                    </div>
                  </div>

                  <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        updatePaper(paper.id, { visible: !paper.visible });
                      }}
                      className="p-1 rounded-md hover:bg-white/80 text-gray-400 hover:text-gray-600"
                    >
                      {paper.visible ? <Eye size={13} /> : <EyeOff size={13} />}
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        updatePaper(paper.id, { locked: !paper.locked });
                      }}
                      className="p-1 rounded-md hover:bg-white/80 text-gray-400 hover:text-gray-600"
                    >
                      {paper.locked ? <Lock size={13} /> : <Unlock size={13} />}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {selectedPaperId && (
            <div className="flex items-center gap-1 p-2 border-t border-gray-100 bg-gray-50/50">
              <button
                onClick={() => reorderLayer(selectedPaperId, "top")}
                className="flex-1 px-2 py-1.5 rounded-lg bg-white border border-gray-200 text-xs text-gray-600 hover:bg-gray-50 flex items-center justify-center gap-0.5 transition-colors"
                title="移至顶层"
              >
                <ChevronUp size={12} />
                <ChevronUp size={12} className="-ml-1" />
              </button>
              <button
                onClick={() => reorderLayer(selectedPaperId, "up")}
                className="flex-1 px-2 py-1.5 rounded-lg bg-white border border-gray-200 text-xs text-gray-600 hover:bg-gray-50 flex items-center justify-center gap-1 transition-colors"
              >
                <ChevronUp size={14} />
                上移
              </button>
              <button
                onClick={() => reorderLayer(selectedPaperId, "down")}
                className="flex-1 px-2 py-1.5 rounded-lg bg-white border border-gray-200 text-xs text-gray-600 hover:bg-gray-50 flex items-center justify-center gap-1 transition-colors"
              >
                <ChevronDown size={14} />
                下移
              </button>
              <button
                onClick={() => reorderLayer(selectedPaperId, "bottom")}
                className="flex-1 px-2 py-1.5 rounded-lg bg-white border border-gray-200 text-xs text-gray-600 hover:bg-gray-50 flex items-center justify-center gap-0.5 transition-colors"
                title="移至底层"
              >
                <ChevronDown size={12} />
                <ChevronDown size={12} className="-ml-1" />
              </button>
              <button
                onClick={() => removePaper(selectedPaperId)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                title="删除"
              >
                <Trash2 size={15} />
              </button>
            </div>
          )}
        </div>
      ) : (
        <button
          onClick={() => setLayerPanelOpen(true)}
          className="w-10 h-10 rounded-xl bg-white/95 backdrop-blur-sm shadow-xl border border-gray-100 flex items-center justify-center text-gray-600 hover:bg-white hover:text-indigo-600 transition-all"
          title="显示图层面板"
        >
          <ChevronRight size={18} className="rotate-180" />
        </button>
      )}
    </div>
  );
}
