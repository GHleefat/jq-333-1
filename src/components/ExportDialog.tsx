import { useState, useRef } from "react";
import { X, Download, Image, FileJson, Loader2 } from "lucide-react";
import { useStore } from "@/store/useStore";
import { cn } from "@/lib/utils";

export default function ExportDialog() {
  const setExportDialogOpen = useStore((s) => s.setExportDialogOpen);
  const papers = useStore((s) => s.papers);
  const lightConfig = useStore((s) => s.lightConfig);
  const [format, setFormat] = useState<"png" | "json">("png");
  const [quality, setQuality] = useState(1);
  const [exporting, setExporting] = useState(false);

  const handleExport = async () => {
    setExporting(true);

    await new Promise((resolve) => setTimeout(resolve, 800));

    if (format === "json") {
      const data = {
        version: "1.0",
        createdAt: new Date().toISOString(),
        papers,
        lightConfig,
      };
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `paper-craft-${Date.now()}.json`;
      a.click();
      URL.revokeObjectURL(url);
    }

    setExporting(false);
    setExportDialogOpen(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
      onClick={() => !exporting && setExportDialogOpen(false)}
    >
      <div
        className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden animate-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-indigo-50 to-purple-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/25">
              <Download size={18} className="text-white" />
            </div>
            <div>
              <h2 className="font-semibold text-gray-900">导出作品</h2>
              <p className="text-xs text-gray-500">保存你的纸艺创作</p>
            </div>
          </div>
          <button
            onClick={() => !exporting && setExportDialogOpen(false)}
            disabled={exporting}
            className="p-2 rounded-xl hover:bg-white/60 text-gray-500 hover:text-gray-700 transition-colors disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              导出格式
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setFormat("png")}
                disabled={exporting}
                className={cn(
                  "p-4 rounded-xl border-2 transition-all text-left",
                  format === "png"
                    ? "border-indigo-500 bg-indigo-50/50"
                    : "border-gray-200 hover:border-gray-300 bg-white",
                )}
              >
                <div className="flex items-center gap-2 mb-1">
                  <Image
                    size={18}
                    className={
                      format === "png" ? "text-indigo-600" : "text-gray-400"
                    }
                  />
                  <span
                    className={cn(
                      "font-medium text-sm",
                      format === "png" ? "text-indigo-700" : "text-gray-700",
                    )}
                  >
                    PNG 图片
                  </span>
                </div>
                <p className="text-xs text-gray-500 ml-7">
                  导出渲染好的透明背景图
                </p>
              </button>

              <button
                onClick={() => setFormat("json")}
                disabled={exporting}
                className={cn(
                  "p-4 rounded-xl border-2 transition-all text-left",
                  format === "json"
                    ? "border-indigo-500 bg-indigo-50/50"
                    : "border-gray-200 hover:border-gray-300 bg-white",
                )}
              >
                <div className="flex items-center gap-2 mb-1">
                  <FileJson
                    size={18}
                    className={
                      format === "json" ? "text-indigo-600" : "text-gray-400"
                    }
                  />
                  <span
                    className={cn(
                      "font-medium text-sm",
                      format === "json" ? "text-indigo-700" : "text-gray-700",
                    )}
                  >
                    JSON 项目
                  </span>
                </div>
                <p className="text-xs text-gray-500 ml-7">
                  保存项目数据，可再次编辑
                </p>
              </button>
            </div>
          </div>

          {format === "png" && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-gray-700">
                  图像质量
                </label>
                <span className="text-sm font-medium text-indigo-600">
                  {quality === 0.5
                    ? "低"
                    : quality === 1
                      ? "中"
                      : quality === 1.5
                        ? "高"
                        : "超高清"}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {[0.5, 1, 1.5, 2].map((q) => (
                  <button
                    key={q}
                    onClick={() => setQuality(q)}
                    disabled={exporting}
                    className={cn(
                      "py-2 rounded-lg text-xs font-medium transition-all border",
                      quality === q
                        ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                        : "bg-white text-gray-600 border-gray-200 hover:border-gray-300",
                    )}
                  >
                    {q === 0.5
                      ? "50%"
                      : q === 1
                        ? "100%"
                        : q === 1.5
                          ? "150%"
                          : "200%"}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="bg-gradient-to-br from-gray-50 to-gray-100/50 rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">图层数量</span>
              <span className="font-medium text-gray-900">
                {papers.length} 张纸片
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">切割线条</span>
              <span className="font-medium text-gray-900">
                {papers.reduce((sum, p) => sum + p.cutLines.length, 0)} 条
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">灯光预设</span>
              <span className="font-medium text-gray-900 capitalize">
                {lightConfig.preset === "warm"
                  ? "暖色"
                  : lightConfig.preset === "cool"
                    ? "冷色"
                    : lightConfig.preset === "gallery"
                      ? "画廊"
                      : "自定义"}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50/50">
          <button
            onClick={() => !exporting && setExportDialogOpen(false)}
            disabled={exporting}
            className="flex-1 px-4 py-2.5 rounded-xl font-medium text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            取消
          </button>
          <button
            onClick={handleExport}
            disabled={exporting}
            className="flex-1 px-4 py-2.5 rounded-xl font-medium text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 shadow-lg shadow-indigo-500/25 transition-all disabled:opacity-70 flex items-center justify-center gap-2"
          >
            {exporting ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                导出中...
              </>
            ) : (
              <>
                <Download size={16} />
                导出
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
