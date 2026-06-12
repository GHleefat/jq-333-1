import {
  MousePointer2,
  Square,
  Circle,
  Scissors,
  Layers,
  Trash2,
  Download,
} from "lucide-react";
import { useStore, type ToolType } from "@/store/useStore";
import { cn } from "@/lib/utils";

const tools: { type: ToolType; icon: typeof MousePointer2; label: string }[] = [
  { type: "select", icon: MousePointer2, label: "选择" },
  { type: "addSquare", icon: Square, label: "添加方形" },
  { type: "addCircle", icon: Circle, label: "添加圆形" },
  { type: "cut", icon: Scissors, label: "切割线" },
  { type: "fold", icon: Layers, label: "折叠调整" },
  { type: "delete", icon: Trash2, label: "删除" },
];

export default function Toolbar() {
  const activeTool = useStore((s) => s.activeTool);
  const setActiveTool = useStore((s) => s.setActiveTool);
  const addShape = useStore((s) => s.addShape);
  const selectedPaperId = useStore((s) => s.selectedPaperId);
  const removePaper = useStore((s) => s.removePaper);
  const setExportDialogOpen = useStore((s) => s.setExportDialogOpen);

  const handleToolClick = (tool: ToolType) => {
    if (tool === "addSquare") {
      addShape("square");
      setActiveTool("select");
    } else if (tool === "addCircle") {
      addShape("circle");
      setActiveTool("select");
    } else if (tool === "delete" && selectedPaperId) {
      removePaper(selectedPaperId);
    } else {
      setActiveTool(tool);
    }
  };

  return (
    <div className="absolute left-4 top-1/2 -translate-y-1/2 z-10 bg-white/95 backdrop-blur-sm rounded-2xl shadow-xl p-2 flex flex-col gap-1 border border-gray-100">
      {tools.map(({ type, icon: Icon, label }) => {
        const isActive = activeTool === type;
        const isDisabled = type === "delete" && !selectedPaperId;
        return (
          <button
            key={type}
            onClick={() => handleToolClick(type)}
            disabled={isDisabled}
            className={cn(
              "group relative w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-200",
              isActive
                ? "bg-gradient-to-br from-indigo-500 to-indigo-600 text-white shadow-lg shadow-indigo-500/30 scale-105"
                : isDisabled
                  ? "text-gray-300 cursor-not-allowed"
                  : "text-gray-600 hover:bg-gray-100 hover:text-gray-900",
            )}
            title={label}
          >
            <Icon size={22} strokeWidth={isActive ? 2.2 : 1.8} />
            <span className="absolute left-14 bg-gray-900 text-white text-xs px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
              {label}
            </span>
          </button>
        );
      })}

      <div className="h-px bg-gray-200 my-2 mx-2" />

      <button
        onClick={() => setExportDialogOpen(true)}
        className="group relative w-12 h-12 rounded-xl flex items-center justify-center text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-all duration-200"
        title="导出渲染"
      >
        <Download size={22} strokeWidth={1.8} />
        <span className="absolute left-14 bg-gray-900 text-white text-xs px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
          导出渲染
        </span>
      </button>
    </div>
  );
}
