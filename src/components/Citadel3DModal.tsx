import React, { useEffect, useRef, useState } from 'react';
import { Box3D, CITADEL_3D_MODELS, Citadel3DModelSpec } from '../data/citadel3dModels';

interface Citadel3DModalProps {
  initialModel: Citadel3DModelSpec;
  onClose: () => void;
}

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface ProjectedFace {
  pts: Array<{ x: number; y: number }>;
  depth: number;
  fill: string;
  stroke: string;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function shadeColor(hex: string, factor: number): string {
  const [r, g, b] = hexToRgb(hex);
  const clampByte = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return `rgb(${clampByte(r * factor)}, ${clampByte(g * factor)}, ${clampByte(b * factor)})`;
}

function rotatePoint(p: Vec3, yaw: number, pitch: number): Vec3 {
  // Rotate around Y axis (yaw)
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const x1 = p.x * cosY - p.z * sinY;
  const z1 = p.x * sinY + p.z * cosY;

  // Rotate around X axis (pitch)
  const cosX = Math.cos(pitch);
  const sinX = Math.sin(pitch);
  const y2 = p.y * cosX - z1 * sinX;
  const z2 = p.y * sinX + z1 * cosX;

  return { x: x1, y: y2, z: z2 };
}

function normalize(v: Vec3): Vec3 {
  const len = Math.hypot(v.x, v.y, v.z) || 1;
  return { x: v.x / len, y: v.y / len, z: v.z / len };
}

const LIGHT_DIR = normalize({ x: 0.48, y: 0.78, z: 0.42 });

// 6 faces of a box with outward normals (local coords)
const BOX_FACES: Array<{ indices: [number, number, number, number]; normal: Vec3 }> = [
  { indices: [0, 1, 2, 3], normal: { x: 0, y: 0, z: 1 } },  // Front (+Z)
  { indices: [5, 4, 7, 6], normal: { x: 0, y: 0, z: -1 } }, // Back (-Z)
  { indices: [4, 0, 3, 7], normal: { x: -1, y: 0, z: 0 } }, // Left (-X)
  { indices: [1, 5, 6, 2], normal: { x: 1, y: 0, z: 0 } },  // Right (+X)
  { indices: [3, 2, 6, 7], normal: { x: 0, y: 1, z: 0 } },  // Top (+Y)
  { indices: [4, 5, 1, 0], normal: { x: 0, y: -1, z: 0 } }, // Bottom (-Y)
];

function collectBoxFaces(
  box: Box3D,
  yaw: number,
  pitch: number,
  zoom: number,
  width: number,
  height: number,
  timeSec: number
): ProjectedFace[] {
  const hw = box.w / 2;
  const hh = box.h / 2;
  const hd = box.d / 2;

  const verts: Vec3[] = [
    { x: box.x - hw, y: box.y - hh, z: box.z + hd }, // 0
    { x: box.x + hw, y: box.y - hh, z: box.z + hd }, // 1
    { x: box.x + hw, y: box.y + hh, z: box.z + hd }, // 2
    { x: box.x - hw, y: box.y + hh, z: box.z + hd }, // 3
    { x: box.x - hw, y: box.y - hh, z: box.z - hd }, // 4
    { x: box.x + hw, y: box.y - hh, z: box.z - hd }, // 5
    { x: box.x + hw, y: box.y + hh, z: box.z - hd }, // 6
    { x: box.x - hw, y: box.y + hh, z: box.z - hd }, // 7
  ];

  const camDist = 470 / zoom;
  const fov = 420;
  const cx = width / 2;
  const cy = height * 0.56;

  const transformed = verts.map((v) => rotatePoint(v, yaw, pitch));
  const projected = transformed.map((v) => {
    const zSafe = Math.max(40, camDist - v.z);
    const scale = fov / zSafe;
    return {
      x: cx + v.x * scale,
      y: cy - v.y * scale,
      z: zSafe,
    };
  });

  const faces: ProjectedFace[] = [];

  for (const f of BOX_FACES) {
    const p0 = projected[f.indices[0]];
    const p1 = projected[f.indices[1]];
    const p2 = projected[f.indices[2]];
    const p3 = projected[f.indices[3]];

    // Screen-space winding check (backface culling)
    const cross = (p1.x - p0.x) * (p2.y - p0.y) - (p1.y - p0.y) * (p2.x - p0.x);
    if (cross >= 0) continue;

    // Directional sunlight shading in rotated space
    const rotN = rotatePoint(f.normal, yaw, pitch);
    const ndotl = Math.max(0, rotN.x * LIGHT_DIR.x + rotN.y * LIGHT_DIR.y + rotN.z * LIGHT_DIR.z);
    let shade = 0.54 + ndotl * 0.56;
    if (f.normal.y > 0.5) shade += 0.08; // Warm sunlit rooftops
    if (box.isWater) {
      shade = 0.88 + Math.sin(timeSec * 2.8 + box.x * 0.05) * 0.1;
    }

    const avgDepth = (p0.z + p1.z + p2.z + p3.z) / 4;

    faces.push({
      pts: [
        { x: p0.x, y: p0.y },
        { x: p1.x, y: p1.y },
        { x: p2.x, y: p2.y },
        { x: p3.x, y: p3.y },
      ],
      depth: avgDepth,
      fill: shadeColor(box.color, shade),
      stroke: box.isWater ? 'rgba(205, 248, 255, 0.5)' : 'rgba(64, 32, 16, 0.28)',
    });
  }

  return faces;
}

export const Citadel3DModal: React.FC<Citadel3DModalProps> = ({ initialModel, onClose }) => {
  const [model, setModel] = useState<Citadel3DModelSpec>(initialModel);
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [zoom, setZoom] = useState<number>(initialModel.defaultZoom);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cameraRef = useRef({
    yaw: initialModel.defaultYaw,
    pitch: initialModel.defaultPitch,
    dragging: false,
    lastX: 0,
    lastY: 0,
  });
  const autoRotateRef = useRef(autoRotate);
  const zoomRef = useRef(zoom);

  autoRotateRef.current = autoRotate;
  zoomRef.current = zoom;

  const handleSelectModel = (next: Citadel3DModelSpec) => {
    setModel(next);
    cameraRef.current.yaw = next.defaultYaw;
    cameraRef.current.pitch = next.defaultPitch;
    setZoom(next.defaultZoom);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let lastNow = performance.now();

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;
      const timeSec = now / 1000;

      if (autoRotateRef.current && !cameraRef.current.dragging) {
        cameraRef.current.yaw += dt * 0.36;
      }

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Warm golden Sindh sky-to-horizon backdrop
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#1D4E63');
      sky.addColorStop(0.55, '#59A0B0');
      sky.addColorStop(0.78, '#E6BE8A');
      sky.addColorStop(1, '#C4915C');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Soft warm sun glow
      const sun = ctx.createRadialGradient(w * 0.82, h * 0.18, 6, w * 0.82, h * 0.18, 95);
      sun.addColorStop(0, 'rgba(255, 246, 205, 0.92)');
      sun.addColorStop(0.4, 'rgba(255, 224, 150, 0.35)');
      sun.addColorStop(1, 'rgba(255, 224, 150, 0)');
      ctx.fillStyle = sun;
      ctx.fillRect(0, 0, w, h);

      // Project & depth-sort all 3D faces
      const allFaces: ProjectedFace[] = [];
      for (const box of model.boxes) {
        const boxFaces = collectBoxFaces(
          box,
          cameraRef.current.yaw,
          cameraRef.current.pitch,
          zoomRef.current,
          w,
          h,
          timeSec
        );
        for (const f of boxFaces) allFaces.push(f);
      }

      allFaces.sort((a, b) => b.depth - a.depth);

      for (const face of allFaces) {
        ctx.beginPath();
        ctx.moveTo(face.pts[0].x, face.pts[0].y);
        ctx.lineTo(face.pts[1].x, face.pts[1].y);
        ctx.lineTo(face.pts[2].x, face.pts[2].y);
        ctx.lineTo(face.pts[3].x, face.pts[3].y);
        ctx.closePath();
        ctx.fillStyle = face.fill;
        ctx.fill();
        ctx.strokeStyle = face.stroke;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Subtle compass & drag cue overlay
      ctx.fillStyle = 'rgba(23, 33, 44, 0.72)';
      ctx.fillRect(12, h - 34, 240, 22);
      ctx.fillStyle = '#FAF5EB';
      ctx.font = '700 11px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('Drag to rotate 360° · Prime c. 2200 BCE', 20, h - 19);

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [model]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    cameraRef.current.dragging = true;
    cameraRef.current.lastX = e.clientX;
    cameraRef.current.lastY = e.clientY;
    setAutoRotate(false);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!cameraRef.current.dragging) return;
    const dx = e.clientX - cameraRef.current.lastX;
    const dy = e.clientY - cameraRef.current.lastY;
    cameraRef.current.lastX = e.clientX;
    cameraRef.current.lastY = e.clientY;
    cameraRef.current.yaw += dx * 0.011;
    cameraRef.current.pitch = Math.max(0.15, Math.min(1.15, cameraRef.current.pitch + dy * 0.009));
  };

  const handlePointerUp = () => {
    cameraRef.current.dragging = false;
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="citadel-3d-title">
      <div className="modal-card modal-3d">
        <div className="modal-header">
          <div>
            <div className="hotspot-badges">
              <span className="category-pill">🧊 3D Prime Reconstruction</span>
              <span className="new-discovery-pill">{model.eraLabel}</span>
            </div>
            <h2 id="citadel-3d-title" className="modal-title">
              {model.title}
            </h2>
            <p className="npc-perspective">{model.subtitle}</p>
          </div>
          <button type="button" className="icon-close-btn" onClick={onClose} aria-label="Close 3D reconstruction">
            ✕
          </button>
        </div>

        {/* Citadel 3D Model Switcher Bar */}
        <div className="switcher-3d" role="tablist" aria-label="Switch Citadel 3D building">
          {CITADEL_3D_MODELS.map((m) => (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={m.id === model.id}
              className={m.id === model.id ? 'switch-3d-btn switch-3d-active' : 'switch-3d-btn'}
              onClick={() => handleSelectModel(m)}
            >
              {m.title.split('(')[0].trim()}
            </button>
          ))}
        </div>

        <div className="body-3d">
          <div className="viewport-3d-col">
            <canvas
              ref={canvasRef}
              width={560}
              height={370}
              className="canvas-3d"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              aria-label={`Interactive 3D architectural model of ${model.title}. Drag to rotate.`}
            />

            <div className="controls-3d">
              <button
                type="button"
                className="btn-secondary btn-compact"
                onClick={() => setAutoRotate((r) => !r)}
              >
                {autoRotate ? '⏸ Pause Spin' : '▶ Auto-Spin'}
              </button>
              <button
                type="button"
                className="btn-secondary btn-compact"
                onClick={() => setZoom((z) => Math.min(1.5, Number((z + 0.15).toFixed(2))))}
              >
                🔍+ Zoom In
              </button>
              <button
                type="button"
                className="btn-secondary btn-compact"
                onClick={() => setZoom((z) => Math.max(0.72, Number((z - 0.15).toFixed(2))))}
              >
                🔍− Zoom Out
              </button>
              <button
                type="button"
                className="btn-secondary btn-compact"
                onClick={() => {
                  cameraRef.current.yaw = model.defaultYaw;
                  cameraRef.current.pitch = model.defaultPitch;
                  setZoom(model.defaultZoom);
                  setAutoRotate(true);
                }}
              >
                ↺ Reset View
              </button>
            </div>
          </div>

          <div className="info-3d-col">
            <h3>How It Looked in Its Prime</h3>
            <p className="summary-3d">{model.summary}</p>

            <div className="facts-3d-box">
              <div className="box-label">🏛️ Architectural Details</div>
              <ul>
                {model.architecturalFacts.map((fact) => (
                  <li key={fact}>{fact}</li>
                ))}
              </ul>
            </div>

            <div className="citation-footer">
              <strong>Archaeological Source:</strong> {model.sourceCitation}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
