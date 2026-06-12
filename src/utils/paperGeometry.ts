import * as THREE from "three";
import type { CutLine } from "@/store/useStore";

export function createSquareGeometry(
  width: number,
  height: number,
  segments: number = 20,
): THREE.BufferGeometry {
  const geometry = new THREE.PlaneGeometry(width, height, segments, segments);
  geometry.computeVertexNormals();
  return geometry;
}

export function createCircleGeometry(
  radius: number,
  segments: number = 64,
): THREE.BufferGeometry {
  const geometry = new THREE.CircleGeometry(radius, segments);
  const positions = geometry.attributes.position;
  const uvs = geometry.attributes.uv;

  const subdividedPositions: number[] = [];
  const subdividedUvs: number[] = [];
  const subdividedNormals: number[] = [];
  const ringCount = 16;

  for (let ring = 0; ring <= ringCount; ring++) {
    const r = (ring / ringCount) * radius;
    const ringSegments = ring === 0 ? 1 : segments;
    for (let i = 0; i < ringSegments; i++) {
      const angle = (i / ringSegments) * Math.PI * 2;
      const x = r * Math.cos(angle);
      const y = r * Math.sin(angle);
      subdividedPositions.push(x, y, 0);
      subdividedUvs.push((x / radius) * 0.5 + 0.5, (y / radius) * 0.5 + 0.5);
      subdividedNormals.push(0, 0, 1);
    }
  }

  const indices: number[] = [];
  for (let ring = 0; ring < ringCount; ring++) {
    const currentRingStart = ring === 0 ? 0 : 1 + (ring - 1) * segments;
    const nextRingStart = 1 + ring * segments;
    const currentCount = ring === 0 ? 1 : segments;
    const nextCount = segments;

    if (ring === 0) {
      for (let i = 0; i < segments; i++) {
        const next = (i + 1) % segments;
        indices.push(0, nextRingStart + i, nextRingStart + next);
      }
    } else {
      for (let i = 0; i < segments; i++) {
        const next = (i + 1) % segments;
        indices.push(
          currentRingStart + i,
          nextRingStart + i,
          nextRingStart + next,
        );
        indices.push(
          currentRingStart + i,
          nextRingStart + next,
          currentRingStart + next,
        );
      }
    }
  }

  const newGeometry = new THREE.BufferGeometry();
  newGeometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(subdividedPositions, 3),
  );
  newGeometry.setAttribute(
    "uv",
    new THREE.Float32BufferAttribute(subdividedUvs, 2),
  );
  newGeometry.setAttribute(
    "normal",
    new THREE.Float32BufferAttribute(subdividedNormals, 3),
  );
  newGeometry.setIndex(indices);
  newGeometry.computeVertexNormals();

  return newGeometry;
}

function signedDistanceToLine(
  px: number,
  py: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.sqrt(dx * dx + dy * dy);
  if (len < 0.0001) return 0;
  return (dx * (py - y1) - dy * (px - x1)) / len;
}

export function applyFoldsToGeometry(
  geometry: THREE.BufferGeometry,
  cutLines: CutLine[],
  paperShape: "square" | "circle",
  paperWidth: number,
  paperHeight: number,
  paperRadius: number,
): THREE.BufferGeometry {
  const cloned = geometry.clone();
  const positions = cloned.attributes.position;

  const halfW = paperWidth / 2;
  const halfH = paperHeight / 2;

  for (let i = 0; i < positions.count; i++) {
    let x = positions.getX(i);
    let y = positions.getY(i);
    let z = positions.getZ(i);

    for (const cutLine of cutLines) {
      if (Math.abs(cutLine.foldAngle) < 0.1) continue;

      const localX1 = cutLine.startPoint[0];
      const localY1 = cutLine.startPoint[1];
      const localX2 = cutLine.endPoint[0];
      const localY2 = cutLine.endPoint[1];

      const worldX1 = localX1 - halfW;
      const worldY1 = localY1 - halfH;
      const worldX2 = localX2 - halfW;
      const worldY2 = localY2 - halfH;

      const dist = signedDistanceToLine(
        x,
        y,
        worldX1,
        worldY1,
        worldX2,
        worldY2,
      );
      const side = cutLine.foldDirection === "up" ? 1 : -1;

      if (side * dist > 0) {
        const dx = worldX2 - worldX1;
        const dy = worldY2 - worldY1;
        const len = Math.sqrt(dx * dx + dy * dy);
        if (len < 0.0001) continue;

        const axisX = dx / len;
        const axisY = dy / len;

        const projX = worldX1;
        const projY = worldY1;

        const relX = x - projX;
        const relY = y - projY;

        const alongAxis = relX * axisX + relY * axisY;

        const perpX = relX - alongAxis * axisX;
        const perpY = relY - alongAxis * axisY;

        const angleRad = (cutLine.foldAngle * Math.PI) / 180;

        if (cutLine.bendMode === "fold") {
          const cos = Math.cos(angleRad);
          const sin = Math.sin(angleRad);

          const newPerpX = perpX * cos;
          const newPerpZ = -perpX * axisX * sin * 0 + perpY * sin;

          const newPerpY = perpY * cos;
          const newZ =
            -(perpX * axisY - perpY * axisX) *
            Math.sin(angleRad) *
            (side > 0 ? 1 : -1);

          x = projX + alongAxis * axisX + perpX * cos;
          y = projY + alongAxis * axisY + perpY * cos;
          z = z + Math.abs(dist) * Math.sin(angleRad) * (side > 0 ? 1 : -1);
        } else {
          const bendAngle = angleRad;
          const perpDist = Math.sqrt(perpX * perpX + perpY * perpY);
          const bendRadius = cutLine.bendRadius;

          if (perpDist > 0.001) {
            const t = perpDist / (bendRadius + perpDist);
            const curvedAngle = bendAngle * t;

            const cos = Math.cos(curvedAngle);
            const sin = Math.sin(curvedAngle);

            x = projX + alongAxis * axisX + perpX * cos;
            y = projY + alongAxis * axisY + perpY * cos;
            z = z + perpDist * Math.sin(curvedAngle) * (side > 0 ? 1 : -1);
          }
        }
      }
    }

    positions.setXYZ(i, x, y, z);
  }

  positions.needsUpdate = true;
  cloned.computeVertexNormals();
  return cloned;
}

export function createPaperMaterial(color: string): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(color),
    side: THREE.DoubleSide,
    roughness: 0.85,
    metalness: 0.0,
    flatShading: false,
  });
}

export function createPaperBackMaterial(
  color: string,
): THREE.MeshStandardMaterial {
  const c = new THREE.Color(color);
  c.multiplyScalar(0.85);
  return new THREE.MeshStandardMaterial({
    color: c,
    side: THREE.DoubleSide,
    roughness: 0.9,
    metalness: 0.0,
    flatShading: false,
  });
}
