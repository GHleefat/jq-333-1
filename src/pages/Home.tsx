import { useRef, useState, useEffect, useCallback } from "react";
import { Canvas, useThree, ThreeEvent } from "@react-three/fiber";
import {
  OrbitControls,
  Environment,
  Grid,
  ContactShadows,
} from "@react-three/drei";
import * as THREE from "three";
import {
  EffectComposer,
  SSAO,
  Bloom,
  Vignette,
} from "@react-three/postprocessing";
import { useStore, type PaperPiece } from "@/store/useStore";
import PaperMesh from "@/components/PaperMesh";
import Toolbar from "@/components/Toolbar";
import PropertyPanel from "@/components/PropertyPanel";
import LayerPanel from "@/components/LayerPanel";
import ExportDialog from "@/components/ExportDialog";
import { Sparkles } from "lucide-react";

interface CutLineDrawingState {
  active: boolean;
  paperId: string;
  startPoint: [number, number] | null;
  currentPoint: [number, number] | null;
}

export default function Home() {
  const papers = useStore((s) => s.papers);
  const selectedPaperId = useStore((s) => s.selectedPaperId);
  const selectPaper = useStore((s) => s.selectPaper);
  const activeTool = useStore((s) => s.activeTool);
  const addCutLine = useStore((s) => s.addCutLine);
  const lightConfig = useStore((s) => s.lightConfig);
  const exportDialogOpen = useStore((s) => s.exportDialogOpen);

  const [cutLineState, setCutLineState] = useState<CutLineDrawingState>({
    active: false,
    paperId: "",
    startPoint: null,
    currentPoint: null,
  });

  const [dragging, setDragging] = useState<{
    paperId: string;
    offsetX: number;
    offsetZ: number;
  } | null>(null);

  const handleCanvasClick = () => {
    if (activeTool === "select") {
      selectPaper(null);
    }
  };

  const handlePaperClick = (paper: PaperPiece) => {
    if (activeTool === "select") {
      selectPaper(paper.id);
    }
  };

  const handleCutPointerDown = (
    paper: PaperPiece,
    worldPoint: THREE.Vector3,
  ) => {
    if (activeTool !== "cut") return;

    const localX = worldPoint.x + paper.width / 2;
    const localZ = worldPoint.z + paper.height / 2;

    const clampedX = Math.max(0, Math.min(paper.width, localX));
    const clampedZ = Math.max(0, Math.min(paper.height, localZ));

    selectPaper(paper.id);
    setCutLineState({
      active: true,
      paperId: paper.id,
      startPoint: [clampedX, clampedZ],
      currentPoint: [clampedX, clampedZ],
    });
  };

  const handleCutPointerMove = (
    paper: PaperPiece,
    worldPoint: THREE.Vector3,
  ) => {
    if (!cutLineState.active || cutLineState.paperId !== paper.id) return;

    const localX = worldPoint.x + paper.width / 2;
    const localZ = worldPoint.z + paper.height / 2;

    const clampedX = Math.max(0, Math.min(paper.width, localX));
    const clampedZ = Math.max(0, Math.min(paper.height, localZ));

    setCutLineState((prev) => ({
      ...prev,
      currentPoint: [clampedX, clampedZ],
    }));
  };

  const handleCutPointerUp = () => {
    if (
      !cutLineState.active ||
      !cutLineState.startPoint ||
      !cutLineState.currentPoint
    ) {
      setCutLineState({
        active: false,
        paperId: "",
        startPoint: null,
        currentPoint: null,
      });
      return;
    }

    const dx = cutLineState.currentPoint[0] - cutLineState.startPoint[0];
    const dy = cutLineState.currentPoint[1] - cutLineState.startPoint[1];
    const length = Math.sqrt(dx * dx + dy * dy);

    if (length > 0.1) {
      addCutLine(cutLineState.paperId, {
        startPoint: cutLineState.startPoint,
        endPoint: cutLineState.currentPoint,
      });
    }

    setCutLineState({
      active: false,
      paperId: "",
      startPoint: null,
      currentPoint: null,
    });
  };

  const handleDragStart = (
    paper: PaperPiece,
    worldPoint: THREE.Vector3,
    e: ThreeEvent<PointerEvent>,
  ) => {
    if (activeTool !== "select" || paper.locked) return;

    const offsetX = worldPoint.x - paper.position[0];
    const offsetZ = worldPoint.z - paper.position[2];

    setDragging({
      paperId: paper.id,
      offsetX,
      offsetZ,
    });
    selectPaper(paper.id);
    (e.target as Element).setPointerCapture(e.pointerId);
  };

  const handleDragMove = (paper: PaperPiece, worldPoint: THREE.Vector3) => {
    if (!dragging || dragging.paperId !== paper.id) return;

    const updatePaper = useStore.getState().updatePaper;
    updatePaper(paper.id, {
      position: [
        worldPoint.x - dragging.offsetX,
        paper.position[1],
        worldPoint.z - dragging.offsetZ,
      ],
    });
  };

  const handleDragEnd = (e: ThreeEvent<PointerEvent>) => {
    setDragging(null);
    try {
      (e.target as Element).releasePointerCapture(e.pointerId);
    } catch {}
  };

  return (
    <div className="w-screen h-screen bg-gradient-to-br from-slate-100 via-stone-50 to-amber-50 relative overflow-hidden">
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2 px-4 py-2 bg-white/80 backdrop-blur-md rounded-full shadow-lg border border-white/60">
        <Sparkles size={18} className="text-indigo-500" />
        <span className="text-sm font-semibold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
          纸艺工坊 · Paper Craft Studio
        </span>
        <span className="text-xs text-gray-400 hidden sm:inline">
          切割 · 折叠 · 光影
        </span>
      </div>

      <Toolbar />
      <LayerPanel />
      <PropertyPanel />
      {exportDialogOpen && <ExportDialog />}

      <Canvas
        shadows
        camera={{ position: [0, 6, 8], fov: 45 }}
        onPointerMissed={handleCanvasClick}
        className="!absolute inset-0"
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
      >
        <color attach="background" args={["#fafaf7"]} />

        <ambientLight
          intensity={lightConfig.ambient.intensity}
          color={lightConfig.ambient.color}
        />

        <directionalLight
          position={lightConfig.mainLight.position}
          intensity={lightConfig.mainLight.intensity}
          color={lightConfig.mainLight.color}
          castShadow={lightConfig.mainLight.castShadow}
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-near={0.1}
          shadow-camera-far={50}
          shadow-camera-left={-10}
          shadow-camera-right={10}
          shadow-camera-top={10}
          shadow-camera-bottom={-10}
          shadow-bias={-0.0001}
        />

        <pointLight
          position={lightConfig.fillLight.position}
          intensity={lightConfig.fillLight.intensity}
          color={lightConfig.fillLight.color}
        />

        <pointLight
          position={lightConfig.rimLight.position}
          intensity={lightConfig.rimLight.intensity}
          color={lightConfig.rimLight.color}
        />

        <ContactShadows
          position={[0, -0.5, 0]}
          opacity={0.4}
          scale={20}
          blur={2}
          far={4}
        />

        <Grid
          args={[20, 20]}
          position={[0, -0.49, 0]}
          cellSize={1}
          cellThickness={0.5}
          cellColor="#e8e8e3"
          sectionSize={5}
          sectionThickness={1}
          sectionColor="#d0d0cc"
          fadeDistance={20}
          fadeStrength={1}
          infiniteGrid={true}
        />

        <group>
          {papers
            .slice()
            .sort((a, b) => a.layerOrder - b.layerOrder)
            .map((paper) => (
              <PaperMeshInteractive
                key={paper.id}
                paper={paper}
                selected={selectedPaperId === paper.id}
                activeTool={activeTool}
                onPaperClick={() => handlePaperClick(paper)}
                onCutPointerDown={handleCutPointerDown}
                onCutPointerMove={handleCutPointerMove}
                onCutPointerUp={handleCutPointerUp}
                onDragStart={handleDragStart}
                onDragMove={handleDragMove}
                onDragEnd={handleDragEnd}
                cutLineState={cutLineState}
              />
            ))}
        </group>

        <OrbitControls
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          minPolarAngle={0.2}
          maxPolarAngle={Math.PI / 2.05}
          minDistance={3}
          maxDistance={20}
          target={[0, 0, 0]}
        />

        <EffectComposer multisampling={8} disableNormalPass={false}>
          <SSAO
            blendFunction={THREE.NormalBlending}
            samples={31}
            radius={0.3}
            intensity={0.35}
            luminanceInfluence={0.6}
            worldDistanceThreshold={10}
            worldDistanceFalloff={5}
            worldProximityThreshold={0.5}
            worldProximityFalloff={0.25}
          />
          <Bloom
            luminanceThreshold={0.85}
            luminanceSmoothing={0.9}
            intensity={0.3}
            mipmapBlur
          />
          <Vignette eskil={false} offset={0.2} darkness={0.35} />
        </EffectComposer>
      </Canvas>

      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-4 px-4 py-2 bg-white/80 backdrop-blur-md rounded-full shadow-lg border border-white/60 text-xs text-gray-500">
        <span className="flex items-center gap-1.5">
          <kbd className="px-1.5 py-0.5 bg-gray-100 rounded text-gray-600 font-mono">
            左键
          </kbd>
          选择/拖拽
        </span>
        <span className="w-px h-3 bg-gray-200" />
        <span className="flex items-center gap-1.5">
          <kbd className="px-1.5 py-0.5 bg-gray-100 rounded text-gray-600 font-mono">
            右键
          </kbd>
          旋转视角
        </span>
        <span className="w-px h-3 bg-gray-200" />
        <span className="flex items-center gap-1.5">
          <kbd className="px-1.5 py-0.5 bg-gray-100 rounded text-gray-600 font-mono">
            滚轮
          </kbd>
          缩放
        </span>
      </div>
    </div>
  );
}

function PaperMeshInteractive({
  paper,
  selected,
  activeTool,
  onPaperClick,
  onCutPointerDown,
  onCutPointerMove,
  onCutPointerUp,
  onDragStart,
  onDragMove,
  onDragEnd,
  cutLineState,
}: {
  paper: PaperPiece;
  selected: boolean;
  activeTool: string;
  onPaperClick: () => void;
  onCutPointerDown: (paper: PaperPiece, point: THREE.Vector3) => void;
  onCutPointerMove: (paper: PaperPiece, point: THREE.Vector3) => void;
  onCutPointerUp: () => void;
  onDragStart: (
    paper: PaperPiece,
    point: THREE.Vector3,
    e: ThreeEvent<PointerEvent>,
  ) => void;
  onDragMove: (paper: PaperPiece, point: THREE.Vector3) => void;
  onDragEnd: (e: ThreeEvent<PointerEvent>) => void;
  cutLineState: CutLineDrawingState;
}) {
  const raycastPlane = useRef<THREE.Mesh>(null);
  const { camera, raycaster, pointer } = useThree();
  const [dragActive, setDragActive] = useState(false);

  const getIntersectionPoint = useCallback((): THREE.Vector3 | null => {
    if (!raycastPlane.current) return null;

    raycaster.setFromCamera(pointer, camera);
    const planeMesh = raycastPlane.current;
    const worldPlane = new THREE.Plane();
    const normal = new THREE.Vector3(0, 1, 0);
    normal.applyQuaternion(
      planeMesh.getWorldQuaternion(new THREE.Quaternion()),
    );
    const point = new THREE.Vector3();
    planeMesh.getWorldPosition(point);
    worldPlane.setFromNormalAndCoplanarPoint(normal, point);

    const intersection = new THREE.Vector3();
    raycaster.ray.intersectPlane(worldPlane, intersection);
    return intersection;
  }, [camera, pointer, raycaster]);

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    const point = getIntersectionPoint();
    if (!point) return;

    if (activeTool === "cut") {
      onCutPointerDown(paper, point);
    } else if (activeTool === "select") {
      onPaperClick();
      onDragStart(paper, point, e);
      setDragActive(true);
    }
  };

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    const point = getIntersectionPoint();
    if (!point) return;

    if (activeTool === "cut") {
      onCutPointerMove(paper, point);
    } else if (dragActive && activeTool === "select") {
      e.stopPropagation();
      onDragMove(paper, point);
    }
  };

  const handlePointerUp = (e: ThreeEvent<PointerEvent>) => {
    if (activeTool === "cut") {
      onCutPointerUp();
    }
    if (dragActive) {
      onDragEnd(e);
      setDragActive(false);
    }
  };

  const zOffset = paper.layerOrder * 0.02;

  const showCutPreview =
    cutLineState.active &&
    cutLineState.paperId === paper.id &&
    cutLineState.startPoint &&
    cutLineState.currentPoint;

  return (
    <group>
      <mesh
        ref={raycastPlane}
        position={[
          paper.position[0],
          paper.position[1] + zOffset - 0.001,
          paper.position[2],
        ]}
        rotation={[0, 0, 0]}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
      >
        {paper.shape === "square" ? (
          <planeGeometry args={[paper.width, paper.height]} />
        ) : (
          <circleGeometry args={[paper.radius, 64]} />
        )}
        <meshBasicMaterial transparent opacity={0} />
      </mesh>

      <PaperMesh paper={paper} selected={selected} onClick={onPaperClick} />

      {showCutPreview && (
        <CutLinePreview
          paper={paper}
          startPoint={cutLineState.startPoint!}
          currentPoint={cutLineState.currentPoint!}
          zOffset={zOffset}
        />
      )}
    </group>
  );
}

function CutLinePreview({
  paper,
  startPoint,
  currentPoint,
  zOffset,
}: {
  paper: PaperPiece;
  startPoint: [number, number];
  currentPoint: [number, number];
  zOffset: number;
}) {
  const halfW = paper.width / 2;
  const halfH = paper.height / 2;
  const x1 = startPoint[0] - halfW;
  const y1 = startPoint[1] - halfH;
  const x2 = currentPoint[0] - halfW;
  const y2 = currentPoint[1] - halfH;

  const midX = (x1 + x2) / 2;
  const midY = (y1 + y2) / 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const length = Math.sqrt(dx * dx + dy * dy);
  const angle = Math.atan2(dy, dx);

  return (
    <group>
      <mesh
        position={[
          paper.position[0] + midX,
          paper.position[1] + zOffset + 0.01,
          paper.position[2] + midY,
        ]}
        rotation={[0, 0, angle]}
      >
        <planeGeometry args={[length, 0.03]} />
        <meshBasicMaterial color="#FF4444" transparent opacity={0.9} />
      </mesh>

      <mesh
        position={[
          paper.position[0] + x1,
          paper.position[1] + zOffset + 0.015,
          paper.position[2] + y1,
        ]}
      >
        <sphereGeometry args={[0.04, 16, 16]} />
        <meshBasicMaterial color="#FF4444" />
      </mesh>

      <mesh
        position={[
          paper.position[0] + x2,
          paper.position[1] + zOffset + 0.015,
          paper.position[2] + y2,
        ]}
      >
        <sphereGeometry args={[0.04, 16, 16]} />
        <meshBasicMaterial color="#FF4444" />
      </mesh>
    </group>
  );
}
