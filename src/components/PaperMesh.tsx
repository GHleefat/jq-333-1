import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { PaperPiece } from "@/store/useStore";
import {
  createSquareGeometry,
  createCircleGeometry,
  applyFoldsToGeometry,
  createPaperMaterial,
} from "@/utils/paperGeometry";

interface PaperMeshProps {
  paper: PaperPiece;
  selected: boolean;
  onClick: () => void;
  onPointerDown?: (e: any) => void;
  onPointerMove?: (e: any) => void;
  onPointerUp?: (e: any) => void;
}

export default function PaperMesh({
  paper,
  selected,
  onClick,
  onPointerDown,
  onPointerMove,
  onPointerUp,
}: PaperMeshProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const edgesRef = useRef<THREE.LineSegments>(null);

  const { geometry, material } = useMemo(() => {
    let baseGeom: THREE.BufferGeometry;
    if (paper.shape === "square") {
      baseGeom = createSquareGeometry(paper.width, paper.height, 24);
    } else {
      baseGeom = createCircleGeometry(paper.radius, 48);
    }

    const foldedGeom = applyFoldsToGeometry(
      baseGeom,
      paper.cutLines,
      paper.shape,
      paper.width,
      paper.height,
      paper.radius,
    );

    const mat = createPaperMaterial(paper.color);
    return { geometry: foldedGeom, material: mat };
  }, [
    paper.shape,
    paper.width,
    paper.height,
    paper.radius,
    paper.color,
    paper.cutLines,
  ]);

  const edgesGeometry = useMemo(() => {
    return new THREE.EdgesGeometry(geometry, 30);
  }, [geometry]);

  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.position.set(...paper.position);
      meshRef.current.rotation.set(...paper.rotation);
      meshRef.current.renderOrder = paper.layerOrder;
    }
    if (edgesRef.current) {
      edgesRef.current.position.set(...paper.position);
      edgesRef.current.rotation.set(...paper.rotation);
      edgesRef.current.renderOrder = paper.layerOrder + 0.5;
    }
  });

  if (!paper.visible) return null;

  const zOffset = paper.layerOrder * 0.02;

  return (
    <group>
      <mesh
        ref={meshRef}
        geometry={geometry}
        material={material}
        position={[
          paper.position[0],
          paper.position[1] + zOffset,
          paper.position[2],
        ]}
        rotation={paper.rotation}
        castShadow
        receiveShadow
        onClick={(e) => {
          e.stopPropagation();
          onClick();
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
      >
        {selected && (
          <lineSegments
            ref={edgesRef}
            geometry={edgesGeometry}
            position={[
              paper.position[0],
              paper.position[1] + zOffset + 0.001,
              paper.position[2],
            ]}
            rotation={paper.rotation}
          >
            <lineBasicMaterial color="#4A90D9" linewidth={2} />
          </lineSegments>
        )}
      </mesh>

      {paper.cutLines.map((cutLine) => {
        const halfW = paper.width / 2;
        const halfH = paper.height / 2;
        const x1 = cutLine.startPoint[0] - halfW;
        const y1 = cutLine.startPoint[1] - halfH;
        const x2 = cutLine.endPoint[0] - halfW;
        const y2 = cutLine.endPoint[1] - halfH;

        const midX = (x1 + x2) / 2;
        const midY = (y1 + y2) / 2;
        const dx = x2 - x1;
        const dy = y2 - y1;
        const length = Math.sqrt(dx * dx + dy * dy);
        const angle = Math.atan2(dy, dx);

        return (
          <mesh
            key={cutLine.id}
            position={[
              paper.position[0] + midX,
              paper.position[1] + zOffset + 0.005,
              paper.position[2] + midY,
            ]}
            rotation={[
              paper.rotation[0],
              paper.rotation[1],
              paper.rotation[2] + angle,
            ]}
            onClick={(e) => {
              e.stopPropagation();
              onClick();
            }}
          >
            <planeGeometry args={[length, 0.015]} />
            <meshBasicMaterial
              color={selected ? "#FF6B6B" : "#C53030"}
              transparent
              opacity={0.8}
            />
          </mesh>
        );
      })}
    </group>
  );
}
