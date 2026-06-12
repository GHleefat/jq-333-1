import { create } from "zustand";

export interface CutLine {
  id: string;
  startPoint: [number, number];
  endPoint: [number, number];
  foldAngle: number;
  foldDirection: "up" | "down";
  bendMode: "fold" | "bend";
  bendRadius: number;
}

export interface PaperPiece {
  id: string;
  name: string;
  shape: "square" | "circle";
  color: string;
  width: number;
  height: number;
  radius: number;
  position: [number, number, number];
  rotation: [number, number, number];
  layerOrder: number;
  visible: boolean;
  locked: boolean;
  cutLines: CutLine[];
}

export interface LightConfig {
  ambient: {
    intensity: number;
    color: string;
  };
  mainLight: {
    position: [number, number, number];
    intensity: number;
    color: string;
    castShadow: boolean;
    shadowSoftness: number;
  };
  fillLight: {
    position: [number, number, number];
    intensity: number;
    color: string;
  };
  rimLight: {
    position: [number, number, number];
    intensity: number;
    color: string;
  };
  preset: "warm" | "cool" | "gallery" | "custom";
}

export type ToolType =
  | "select"
  | "addSquare"
  | "addCircle"
  | "cut"
  | "fold"
  | "delete";

interface AppState {
  papers: PaperPiece[];
  selectedPaperId: string | null;
  activeTool: ToolType;
  lightConfig: LightConfig;
  rightPanelTab: "properties" | "light";
  layerPanelOpen: boolean;
  exportDialogOpen: boolean;

  addShape: (shape: "square" | "circle") => void;
  removePaper: (id: string) => void;
  updatePaper: (id: string, updates: Partial<PaperPiece>) => void;
  selectPaper: (id: string | null) => void;
  setActiveTool: (tool: ToolType) => void;
  addCutLine: (
    paperId: string,
    line: Omit<
      CutLine,
      "id" | "foldAngle" | "foldDirection" | "bendMode" | "bendRadius"
    >,
  ) => void;
  removeCutLine: (paperId: string, lineId: string) => void;
  updateCutLine: (
    paperId: string,
    lineId: string,
    updates: Partial<CutLine>,
  ) => void;
  reorderLayer: (
    paperId: string,
    direction: "up" | "down" | "top" | "bottom",
  ) => void;
  updateLight: (updates: Partial<LightConfig>) => void;
  setRightPanelTab: (tab: "properties" | "light") => void;
  setLayerPanelOpen: (open: boolean) => void;
  setExportDialogOpen: (open: boolean) => void;
}

let nextId = 1;
const genId = () => `paper-${nextId++}`;
let cutLineNextId = 1;
const genCutLineId = () => `cutline-${cutLineNextId++}`;

const defaultLightConfig: LightConfig = {
  ambient: {
    intensity: 0.4,
    color: "#fff5e6",
  },
  mainLight: {
    position: [5, 8, 5],
    intensity: 1.2,
    color: "#ffeedd",
    castShadow: true,
    shadowSoftness: 3,
  },
  fillLight: {
    position: [-4, 3, -2],
    intensity: 0.4,
    color: "#cce0ff",
  },
  rimLight: {
    position: [0, 2, -6],
    intensity: 0.3,
    color: "#ffe8cc",
  },
  preset: "warm",
};

const PAPER_COLORS = [
  "#F5F0E8",
  "#FFF8DC",
  "#FAEBD7",
  "#FFE4C4",
  "#E8D5B7",
  "#D4A574",
  "#C19A6B",
  "#8B6914",
  "#A8C5A0",
  "#7FB3A0",
  "#B5C7D3",
  "#8FAEC2",
  "#D4A5A5",
  "#C97070",
  "#E8B4B8",
  "#D4A5D4",
  "#FFFFFF",
  "#F0F0F0",
  "#D0D0D0",
  "#808080",
];

export { PAPER_COLORS };

export const useStore = create<AppState>((set, get) => ({
  papers: [],
  selectedPaperId: null,
  activeTool: "select",
  lightConfig: defaultLightConfig,
  rightPanelTab: "properties",
  layerPanelOpen: true,
  exportDialogOpen: false,

  addShape: (shape) => {
    const state = get();
    const maxLayer = state.papers.reduce(
      (max, p) => Math.max(max, p.layerOrder),
      -1,
    );
    const id = genId();
    const newPaper: PaperPiece = {
      id,
      name: `${shape === "square" ? "方形" : "圆形"} ${nextId - 1}`,
      shape,
      color: PAPER_COLORS[Math.floor(Math.random() * 8)],
      width: 2,
      height: 2,
      radius: 1,
      position: [
        (Math.random() - 0.5) * 2,
        maxLayer * 0.05 + 0.02,
        (Math.random() - 0.5) * 2,
      ],
      rotation: [0, 0, 0],
      layerOrder: maxLayer + 1,
      visible: true,
      locked: false,
      cutLines: [],
    };
    set({ papers: [...state.papers, newPaper], selectedPaperId: id });
  },

  removePaper: (id) => {
    set((s) => ({
      papers: s.papers.filter((p) => p.id !== id),
      selectedPaperId: s.selectedPaperId === id ? null : s.selectedPaperId,
    }));
  },

  updatePaper: (id, updates) => {
    set((s) => ({
      papers: s.papers.map((p) => (p.id === id ? { ...p, ...updates } : p)),
    }));
  },

  selectPaper: (id) => {
    set({ selectedPaperId: id });
  },

  setActiveTool: (tool) => {
    set({ activeTool: tool });
  },

  addCutLine: (paperId, line) => {
    const newLine: CutLine = {
      ...line,
      id: genCutLineId(),
      foldAngle: 0,
      foldDirection: "up",
      bendMode: "fold",
      bendRadius: 1,
    };
    set((s) => ({
      papers: s.papers.map((p) =>
        p.id === paperId ? { ...p, cutLines: [...p.cutLines, newLine] } : p,
      ),
    }));
  },

  removeCutLine: (paperId, lineId) => {
    set((s) => ({
      papers: s.papers.map((p) =>
        p.id === paperId
          ? { ...p, cutLines: p.cutLines.filter((cl) => cl.id !== lineId) }
          : p,
      ),
    }));
  },

  updateCutLine: (paperId, lineId, updates) => {
    set((s) => ({
      papers: s.papers.map((p) =>
        p.id === paperId
          ? {
              ...p,
              cutLines: p.cutLines.map((cl) =>
                cl.id === lineId ? { ...cl, ...updates } : cl,
              ),
            }
          : p,
      ),
    }));
  },

  reorderLayer: (paperId, direction) => {
    set((s) => {
      const papers = [...s.papers].sort((a, b) => a.layerOrder - b.layerOrder);
      const idx = papers.findIndex((p) => p.id === paperId);
      if (idx === -1) return s;

      if (direction === "up" && idx < papers.length - 1) {
        const temp = papers[idx].layerOrder;
        papers[idx].layerOrder = papers[idx + 1].layerOrder;
        papers[idx + 1].layerOrder = temp;
      } else if (direction === "down" && idx > 0) {
        const temp = papers[idx].layerOrder;
        papers[idx].layerOrder = papers[idx - 1].layerOrder;
        papers[idx - 1].layerOrder = temp;
      } else if (direction === "top") {
        const maxOrder = Math.max(...papers.map((p) => p.layerOrder));
        papers[idx].layerOrder = maxOrder + 1;
      } else if (direction === "bottom") {
        const minOrder = Math.min(...papers.map((p) => p.layerOrder));
        papers[idx].layerOrder = minOrder - 1;
      }

      return { papers };
    });
  },

  updateLight: (updates) => {
    set((s) => ({
      lightConfig: { ...s.lightConfig, ...updates, preset: "custom" },
    }));
  },

  setRightPanelTab: (tab) => set({ rightPanelTab: tab }),
  setLayerPanelOpen: (open) => set({ layerPanelOpen: open }),
  setExportDialogOpen: (open) => set({ exportDialogOpen: open }),
}));
