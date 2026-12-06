import React, { useEffect, useRef } from 'react';
import { CITY_ZONES, HOTSPOTS, WORLD_HEIGHT, WORLD_WIDTH } from '../data/worldData';
import { BUILDING_PHOTOS } from '../data/buildingPhotos';
import { NPCS } from '../data/npcs';
import { AmbientProp, CityZone, Hotspot, NpcCharacter, RectObstacle, ZoneExit, ZoneId } from '../types';

export interface NearbyInteractable {
  kind: 'npc' | 'hotspot';
  id: string;
  label: string;
  sublabel: string;
}

interface CityCanvasProps {
  zoneId: ZoneId;
  spawnPos: { x: number; y: number };
  isPaused: boolean;
  talkedNpcIds: string[];
  discoveredHotspotIds: string[];
  dpadVector: { dx: number; dy: number };
  onZoneTransition: (targetZone: ZoneId, spawnX: number, spawnY: number) => void;
  onOpenNpc: (npc: NpcCharacter) => void;
  onOpenHotspot: (hotspot: Hotspot) => void;
  onOpenBuildingPhoto: (obstacleId: string) => void;
  onNearbyChange: (nearby: NearbyInteractable | null) => void;
}

const PLAYER_RADIUS = 16;
const PLAYER_SPEED = 205;
const INTERACT_DISTANCE = 76;

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function circleIntersectsRect(cx: number, cy: number, r: number, rect: RectObstacle): boolean {
  if (rect.walkable) return false;
  const closestX = clamp(cx, rect.x, rect.x + rect.w);
  const closestY = clamp(cy, rect.y, rect.y + rect.h);
  const dx = cx - closestX;
  const dy = cy - closestY;
  return dx * dx + dy * dy < r * r;
}

function pointInExit(x: number, y: number, exit: ZoneExit): boolean {
  return x >= exit.x - 10 && x <= exit.x + exit.w + 10 && y >= exit.y - 10 && y <= exit.y + exit.h + 10;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function getRoofColors(tone?: RectObstacle['roofTone']): { top: string; front: string; trim: string } {
  switch (tone) {
    case 'citadel':
      return { top: '#D9A773', front: '#A45A3D', trim: '#7A3E27' };
    case 'ochre':
      return { top: '#DFB67E', front: '#B16E45', trim: '#824B2B' };
    case 'sandstone':
      return { top: '#E8CB9F', front: '#BA7E53', trim: '#8C5B38' };
    case 'timber':
      return { top: '#C48B59', front: '#8D5836', trim: '#5F3922' };
    case 'terracotta':
    default:
      return { top: '#D6895E', front: '#A44F34', trim: '#773420' };
  }
}

function drawBrickPattern(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  lineColor: string
): void {
  ctx.save();
  ctx.strokeStyle = lineColor;
  ctx.lineWidth = 1;
  const rowH = 8;
  for (let ry = y + rowH; ry < y + h; ry += rowH) {
    ctx.beginPath();
    ctx.moveTo(x, ry);
    ctx.lineTo(x + w, ry);
    ctx.stroke();
    const offset = Math.floor((ry - y) / rowH) % 2 === 0 ? 0 : 9;
    for (let rx = x + offset + 18; rx < x + w; rx += 18) {
      ctx.beginPath();
      ctx.moveTo(rx, ry - rowH);
      ctx.lineTo(rx, ry);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawObstacle(ctx: CanvasRenderingContext2D, ob: RectObstacle, time: number): void {
  ctx.save();

  if (ob.kind === 'river') {
    const grad = ctx.createLinearGradient(ob.x, 0, ob.x + ob.w, 0);
    grad.addColorStop(0, '#50B7C4');
    grad.addColorStop(0.18, '#2D8FA0');
    grad.addColorStop(1, '#1E6476');
    ctx.fillStyle = grad;
    ctx.fillRect(ob.x, ob.y, ob.w, ob.h);

    // Sandy bank edge
    ctx.fillStyle = '#C8A575';
    ctx.fillRect(ob.x - 10, ob.y, 14, ob.h);

    // Animated water ripples
    ctx.strokeStyle = 'rgba(230, 250, 255, 0.35)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 16; i++) {
      const rx = ob.x + 25 + ((i * 53) % (ob.w - 50));
      const ry = ((i * 45 + time * 26) % (ob.h + 40)) - 20;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.quadraticCurveTo(rx + 12, ry + 5, rx + 26, ry);
      ctx.stroke();
    }

    if (ob.label) {
      ctx.fillStyle = 'rgba(255, 250, 238, 0.9)';
      ctx.font = '700 14px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(ob.label, ob.x + ob.w * 0.56, 48);
      if (ob.sublabel) {
        ctx.font = '600 11px system-ui, sans-serif';
        ctx.fillStyle = 'rgba(230, 248, 252, 0.85)';
        ctx.fillText(ob.sublabel, ob.x + ob.w * 0.56, 66);
      }
    }
    ctx.restore();
    return;
  }

  if (ob.kind === 'great-bath-pool') {
    // Outer stone coping
    ctx.fillStyle = '#B77850';
    drawRoundedRect(ctx, ob.x - 12, ob.y - 12, ob.w + 24, ob.h + 24, 8);
    ctx.fill();
    ctx.strokeStyle = '#6E3B23';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Dark bitumen seal rim
    ctx.fillStyle = '#3B2F2F';
    ctx.fillRect(ob.x - 3, ob.y - 3, ob.w + 6, ob.h + 6);

    // Turquoise water fill
    const poolGrad = ctx.createLinearGradient(ob.x, ob.y, ob.x + ob.w, ob.y + ob.h);
    poolGrad.addColorStop(0, '#3BB4C1');
    poolGrad.addColorStop(0.5, '#278FA0');
    poolGrad.addColorStop(1, '#1E6F82');
    ctx.fillStyle = poolGrad;
    ctx.fillRect(ob.x, ob.y, ob.w, ob.h);

    // North and South brick staircases descending into the water
    for (let s = 0; s < 4; s++) {
      ctx.fillStyle = s % 2 === 0 ? '#C98A61' : '#B5744B';
      ctx.fillRect(ob.x + ob.w / 2 - 42, ob.y + s * 9, 84, 8);
      ctx.fillRect(ob.x + ob.w / 2 - 42, ob.y + ob.h - (s + 1) * 9, 84, 8);
    }

    // Sunlit ripples
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 2;
    for (let r = 0; r < 6; r++) {
      const waveY = ob.y + 52 + r * 24 + Math.sin(time * 2 + r) * 3;
      const waveX = ob.x + 28 + Math.cos(time * 1.4 + r * 1.3) * 14;
      ctx.beginPath();
      ctx.moveTo(waveX, waveY);
      ctx.bezierCurveTo(waveX + 80, waveY - 6, waveX + 160, waveY + 6, waveX + 260, waveY);
      ctx.stroke();
    }

    ctx.fillStyle = '#FFF9EE';
    ctx.font = '700 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(ob.label ?? 'THE GREAT BATH', ob.x + ob.w / 2, ob.y + ob.h / 2 - 4);
    if (ob.sublabel) {
      ctx.font = '600 11px system-ui, sans-serif';
      ctx.fillStyle = '#DDF8FC';
      ctx.fillText(ob.sublabel, ob.x + ob.w / 2, ob.y + ob.h / 2 + 15);
    }
    ctx.restore();
    return;
  }

  if (ob.kind === 'well') {
    const cx = ob.x + ob.w / 2;
    const cy = ob.y + ob.h / 2;
    const radius = Math.min(ob.w, ob.h) / 2;

    // Shadow
    ctx.fillStyle = 'rgba(54, 34, 20, 0.28)';
    ctx.beginPath();
    ctx.ellipse(cx + 5, cy + 7, radius + 3, radius + 1, 0, 0, Math.PI * 2);
    ctx.fill();

    // Outer brick cylinder ring
    ctx.fillStyle = '#BA603E';
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#6E321D';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Inner water
    ctx.fillStyle = '#1B5E73';
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 0.62, 0, Math.PI * 2);
    ctx.fill();

    // Shimmer highlight
    ctx.strokeStyle = 'rgba(180, 240, 255, 0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 0.36 + Math.sin(time * 2.5) * 1.5, 0.3, 1.8);
    ctx.stroke();

    // Timber crossbeam
    ctx.fillStyle = '#6B4226';
    ctx.fillRect(cx - radius - 3, cy - 3, (radius + 3) * 2, 6);

    if (ob.label) {
      ctx.fillStyle = '#332218';
      ctx.font = '700 10px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(ob.label, cx, ob.y + ob.h + 13);
    }
    ctx.restore();
    return;
  }

  if (ob.kind === 'bench') {
    ctx.fillStyle = 'rgba(54, 34, 20, 0.25)';
    ctx.fillRect(ob.x + 4, ob.y + 5, ob.w, ob.h);
    ctx.fillStyle = '#C9794A';
    drawRoundedRect(ctx, ob.x, ob.y, ob.w, ob.h, 4);
    ctx.fill();
    ctx.strokeStyle = '#733B1F';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#FFF6E8';
    ctx.font = '700 10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(ob.label ?? 'Public Bench', ob.x + ob.w / 2, ob.y + 15);
    ctx.restore();
    return;
  }

  if (ob.kind === 'brick-pile') {
    ctx.fillStyle = 'rgba(54, 34, 20, 0.22)';
    ctx.fillRect(ob.x + 6, ob.y + 6, ob.w, ob.h);
    ctx.fillStyle = '#C76542';
    ctx.fillRect(ob.x, ob.y, ob.w, ob.h);
    drawBrickPattern(ctx, ob.x, ob.y, ob.w, ob.h, 'rgba(90, 32, 16, 0.45)');
    ctx.strokeStyle = '#78341E';
    ctx.lineWidth = 2;
    ctx.strokeRect(ob.x, ob.y, ob.w, ob.h);
    if (ob.label) {
      ctx.fillStyle = '#FFF8ED';
      ctx.font = '700 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(ob.label, ob.x + ob.w / 2, ob.y + ob.h / 2 + 3);
    }
    ctx.restore();
    return;
  }

  if (ob.kind === 'crop-field') {
    const isWheat = ob.roofTone === 'wheat';
    // Earthen field berm
    ctx.fillStyle = '#8F6A43';
    drawRoundedRect(ctx, ob.x - 4, ob.y - 4, ob.w + 8, ob.h + 8, 8);
    ctx.fill();

    // Rich dark soil bed
    ctx.fillStyle = '#6E4C2E';
    ctx.fillRect(ob.x, ob.y, ob.w, ob.h);

    // Animated swaying crop rows (golden wheat/barley OR polyculture green millet + pulses + cotton!)
    const rowStep = 15;
    for (let ry = ob.y + 8; ry < ob.y + ob.h - 6; ry += rowStep) {
      const rowIdx = Math.floor((ry - ob.y) / rowStep);
      const sway = Math.sin(time * 2.2 + rowIdx * 0.7) * 2.2;
      if (isWheat) {
        ctx.fillStyle = rowIdx % 2 === 0 ? '#D9A744' : '#C99335';
      } else {
        const palette = ['#4B8545', '#689C4E', '#C79B44', '#5A8E52'];
        ctx.fillStyle = palette[rowIdx % palette.length];
      }
      ctx.fillRect(ob.x + 6 + sway, ry, ob.w - 12, 9);

      // Tiny white cotton bolls / golden grain tufts
      ctx.fillStyle = isWheat ? '#F5D882' : rowIdx % 3 === 0 ? '#FAF5EB' : '#96C96E';
      for (let rx = ob.x + 16; rx < ob.x + ob.w - 16; rx += 22) {
        ctx.beginPath();
        ctx.arc(rx + sway, ry + 4.5, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (ob.label) {
      const badgeW = Math.min(ob.w - 16, 240);
      const badgeH = ob.sublabel ? 34 : 22;
      const bx = ob.x + ob.w / 2 - badgeW / 2;
      const by = ob.y + ob.h / 2 - badgeH / 2;
      ctx.fillStyle = 'rgba(252, 246, 235, 0.92)';
      drawRoundedRect(ctx, bx, by, badgeW, badgeH, 6);
      ctx.fill();
      ctx.strokeStyle = 'rgba(92, 58, 28, 0.45)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.fillStyle = '#2B1B12';
      ctx.font = '700 11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(ob.label, ob.x + ob.w / 2, by + 14);
      if (ob.sublabel) {
        ctx.fillStyle = '#5D3D24';
        ctx.font = '600 9.5px system-ui, sans-serif';
        ctx.fillText(ob.sublabel, ob.x + ob.w / 2, by + 27);
      }
    }
    ctx.restore();
    return;
  }

  if (ob.kind === 'threshing-floor') {
    const cx = ob.x + ob.w / 2;
    const cy = ob.y + ob.h / 2;
    // Paved circular brick threshing terrace
    ctx.fillStyle = '#C99B6B';
    ctx.beginPath();
    ctx.ellipse(cx, cy, ob.w / 2, ob.h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8C5934';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Inner golden grain ring
    ctx.fillStyle = '#E0B96B';
    ctx.beginPath();
    ctx.ellipse(cx, cy, ob.w * 0.34, ob.h * 0.32, 0, 0, Math.PI * 2);
    ctx.fill();

    // Woven harvest baskets around the edge
    const baskets = [
      { dx: -44, dy: -28, col: '#D6A348' },
      { dx: 44, dy: -26, col: '#FAF5EB' },
      { dx: -48, dy: 28, col: '#699B4E' },
      { dx: 48, dy: 28, col: '#C86D3A' },
    ];
    for (const b of baskets) {
      ctx.fillStyle = '#8A562C';
      ctx.beginPath();
      ctx.arc(cx + b.dx, cy + b.dy, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = b.col;
      ctx.beginPath();
      ctx.arc(cx + b.dx, cy + b.dy, 7.5, 0, Math.PI * 2);
      ctx.fill();
    }

    if (ob.label) {
      ctx.fillStyle = '#3B2316';
      ctx.font = '700 11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(ob.label, cx, ob.y + 18);
    }
    ctx.restore();
    return;
  }

  if (ob.kind === 'granary-platform') {
    ctx.fillStyle = 'rgba(54, 34, 20, 0.22)';
    ctx.fillRect(ob.x + 6, ob.y + 8, ob.w, ob.h);
    ctx.fillStyle = '#C99B6B';
    ctx.fillRect(ob.x, ob.y, ob.w, ob.h);
    // Air duct stripes
    ctx.fillStyle = '#8F5B37';
    for (let dx = ob.x + 16; dx < ob.x + ob.w - 14; dx += 28) {
      ctx.fillRect(dx, ob.y + 14, 12, ob.h - 28);
    }
    ctx.strokeStyle = '#7A4627';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(ob.x, ob.y, ob.w, ob.h);
    if (ob.label) {
      ctx.fillStyle = '#FFF8ED';
      ctx.fillRect(ob.x + 12, ob.y + ob.h / 2 - 16, ob.w - 24, 32);
      ctx.fillStyle = '#3B2316';
      ctx.font = '700 11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(ob.label, ob.x + ob.w / 2, ob.y + ob.h / 2 - 1);
      if (ob.sublabel) {
        ctx.font = '600 9.5px system-ui, sans-serif';
        ctx.fillStyle = '#6A442C';
        ctx.fillText(ob.sublabel, ob.x + ob.w / 2, ob.y + ob.h / 2 + 12);
      }
    }
    ctx.restore();
    return;
  }

  // Standard 2.5D architectural structures
  const wallH = ob.height ?? 20;
  const colors = getRoofColors(ob.roofTone);

  // Drop shadow
  ctx.fillStyle = 'rgba(48, 30, 18, 0.25)';
  ctx.fillRect(ob.x + 8, ob.y + 10, ob.w, ob.h);

  // Front vertical brick facade
  ctx.fillStyle = colors.front;
  ctx.fillRect(ob.x, ob.y + ob.h - wallH, ob.w, wallH);
  drawBrickPattern(ctx, ob.x, ob.y + ob.h - wallH, ob.w, wallH, 'rgba(72, 28, 16, 0.35)');

  // Rooftop plane
  ctx.fillStyle = colors.top;
  ctx.fillRect(ob.x, ob.y, ob.w, ob.h - wallH);

  // Parapet border
  ctx.strokeStyle = colors.trim;
  ctx.lineWidth = 3;
  ctx.strokeRect(ob.x, ob.y, ob.w, ob.h);
  ctx.beginPath();
  ctx.moveTo(ob.x, ob.y + ob.h - wallH);
  ctx.lineTo(ob.x + ob.w, ob.y + ob.h - wallH);
  ctx.stroke();

  // Inner sunken courtyard for courtyard houses
  if (ob.kind === 'courtyard-house' && ob.w > 160 && ob.h > 120) {
    const padX = 28;
    const padY = 20;
    const cw = ob.w - padX * 2;
    const ch = ob.h - wallH - padY * 2;
    if (cw > 40 && ch > 30) {
      ctx.fillStyle = '#C9A87A';
      ctx.fillRect(ob.x + padX, ob.y + padY, cw, ch);
      ctx.strokeStyle = colors.trim;
      ctx.lineWidth = 2;
      ctx.strokeRect(ob.x + padX, ob.y + padY, cw, ch);
      // Courtyard shadow
      ctx.fillStyle = 'rgba(70, 42, 20, 0.18)';
      ctx.fillRect(ob.x + padX, ob.y + padY, cw, 12);
    }
  }

  // Twin glowing pyrotechnical kilns in Room 33
  if (ob.kind === 'kiln-room') {
    const k1x = ob.x + 76;
    const k2x = ob.x + 178;
    const ky = ob.y + 92;
    [k1x, k2x].forEach((kx, idx) => {
      // Brick pit ring
      ctx.fillStyle = '#7E3522';
      ctx.beginPath();
      ctx.arc(kx, ky, 32, 0, Math.PI * 2);
      ctx.fill();
      // 4-inch inner crucible ledge
      ctx.fillStyle = '#B85A34';
      ctx.beginPath();
      ctx.arc(kx, ky, 24, 0, Math.PI * 2);
      ctx.fill();
      // Glowing vitrified fire core
      const glow = 0.78 + Math.sin(time * 4 + idx * 1.7) * 0.2;
      ctx.fillStyle = `rgba(255, 130, 35, ${glow})`;
      ctx.beginPath();
      ctx.arc(kx, ky, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFE499';
      ctx.beginPath();
      ctx.arc(kx, ky, 7, 0, Math.PI * 2);
      ctx.fill();

      // Animated drifting smoke wisps
      for (let s = 0; s < 3; s++) {
        const prog = ((time * 0.45 + s * 0.33 + idx * 0.18) % 1);
        const sx = kx + Math.sin(prog * 5 + idx) * 10;
        const sy = ky - prog * 48;
        ctx.fillStyle = `rgba(245, 240, 232, ${(1 - prog) * 0.45})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 6 + prog * 12, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }

  // Multiple doorways on public halls (visualizing high permeability!)
  if (ob.kind === 'public-hall') {
    const doorCount = ob.w > 220 ? 3 : 2;
    ctx.fillStyle = '#3A2116';
    for (let d = 1; d <= doorCount; d++) {
      const dx = ob.x + (ob.w / (doorCount + 1)) * d - 11;
      ctx.fillRect(dx, ob.y + ob.h - 14, 22, 14);
    }
  } else if (ob.kind === 'courtyard-house' || ob.kind === 'modest-house') {
    // Single private doorway
    ctx.fillStyle = '#3A2116';
    ctx.fillRect(ob.x + ob.w * 0.48 - 10, ob.y + ob.h - 14, 20, 14);
  }

  // Striped canopy on market stalls
  if (ob.kind === 'market-stall') {
    const stripeW = 18;
    for (let sx = ob.x; sx < ob.x + ob.w; sx += stripeW) {
      ctx.fillStyle = Math.floor((sx - ob.x) / stripeW) % 2 === 0 ? '#B93829' : '#F4E6CE';
      ctx.fillRect(sx, ob.y, Math.min(stripeW, ob.x + ob.w - sx), ob.h - wallH);
    }
    ctx.strokeStyle = '#6D2418';
    ctx.lineWidth = 2;
    ctx.strokeRect(ob.x, ob.y, ob.w, ob.h - wallH);
  }

  // Labels
  if (ob.label && ob.kind !== 'pillar') {
    const badgeW = Math.min(ob.w - 14, 225);
    const badgeH = ob.sublabel ? 34 : 22;
    const bx = ob.x + ob.w / 2 - badgeW / 2;
    const by = ob.y + (ob.h - wallH) / 2 - badgeH / 2;
    ctx.fillStyle = 'rgba(252, 246, 235, 0.9)';
    drawRoundedRect(ctx, bx, by, badgeW, badgeH, 6);
    ctx.fill();
    ctx.strokeStyle = 'rgba(119, 52, 32, 0.35)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = '#2B1B12';
    ctx.font = '700 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(ob.label, ob.x + ob.w / 2, by + 14);
    if (ob.sublabel) {
      ctx.fillStyle = '#6E462F';
      ctx.font = '600 9.5px system-ui, sans-serif';
      ctx.fillText(ob.sublabel, ob.x + ob.w / 2, by + 27);
    }
  }

  ctx.restore();
}

function drawProp(ctx: CanvasRenderingContext2D, prop: AmbientProp, time: number): void {
  ctx.save();
  switch (prop.kind) {
    case 'drain-channel': {
      const w = prop.w ?? 14;
      const h = prop.h ?? 100;
      ctx.fillStyle = '#8A5236';
      ctx.fillRect(prop.x - 2, prop.y - 2, w + 4, h + 4);
      ctx.fillStyle = '#3B6F7D';
      ctx.fillRect(prop.x, prop.y, w, h);

      // Brick cover slabs & flowing water glints
      const horizontal = w > h;
      ctx.fillStyle = '#B87A54';
      if (horizontal) {
        for (let sx = prop.x + 6; sx < prop.x + w - 12; sx += 24) {
          ctx.fillRect(sx, prop.y + 1, 14, h - 2);
        }
        ctx.fillStyle = 'rgba(180, 245, 255, 0.7)';
        for (let i = 0; i < 6; i++) {
          const px = prop.x + ((time * 40 + i * 140) % w);
          ctx.fillRect(px, prop.y + h / 2 - 1, 8, 2);
        }
      } else {
        for (let sy = prop.y + 6; sy < prop.y + h - 12; sy += 24) {
          ctx.fillRect(prop.x + 1, sy, w - 2, 14);
        }
        ctx.fillStyle = 'rgba(180, 245, 255, 0.7)';
        for (let i = 0; i < 5; i++) {
          const py = prop.y + ((time * 40 + i * 100) % h);
          ctx.fillRect(prop.x + w / 2 - 1, py, 2, 8);
        }
      }
      break;
    }
    case 'steps': {
      const w = prop.w ?? 60;
      const h = prop.h ?? 100;
      ctx.fillStyle = '#C9A273';
      ctx.fillRect(prop.x, prop.y, w, h);
      ctx.strokeStyle = '#8A5B36';
      ctx.lineWidth = 2;
      for (let x = prop.x; x <= prop.x + w; x += 12) {
        ctx.beginPath();
        ctx.moveTo(x, prop.y);
        ctx.lineTo(x, prop.y + h);
        ctx.stroke();
      }
      break;
    }
    case 'palm': {
      const sway = Math.sin(time * 1.8 + prop.x * 0.05) * 3;
      // Soft ground shadow
      ctx.fillStyle = 'rgba(54, 34, 20, 0.16)';
      ctx.beginPath();
      ctx.ellipse(prop.x + 10, prop.y + 12, 22, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      // Trunk
      ctx.fillStyle = '#7C5335';
      ctx.beginPath();
      ctx.arc(prop.x, prop.y, 6, 0, Math.PI * 2);
      ctx.fill();
      // Palm fronds
      for (let f = 0; f < 6; f++) {
        const angle = (f / 6) * Math.PI * 2 + sway * 0.03;
        ctx.strokeStyle = f % 2 === 0 ? '#3E7A4B' : '#4E8F5B';
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(prop.x, prop.y);
        ctx.quadraticCurveTo(
          prop.x + Math.cos(angle) * 14,
          prop.y + Math.sin(angle) * 14 - 4,
          prop.x + Math.cos(angle) * 26 + sway,
          prop.y + Math.sin(angle) * 24
        );
        ctx.stroke();
      }
      break;
    }
    case 'boat': {
      const bob = Math.sin(time * 2 + prop.y * 0.02) * 4;
      const bx = prop.x;
      const by = prop.y + bob;
      // Boat hull (high upturned prow like the Harappan terracotta boat amulet!)
      ctx.fillStyle = '#6E4227';
      ctx.beginPath();
      ctx.moveTo(bx - 16, by - 45);
      ctx.quadraticCurveTo(bx + 26, by, bx - 16, by + 45);
      ctx.quadraticCurveTo(bx - 36, by, bx - 16, by - 45);
      ctx.fill();
      ctx.strokeStyle = '#3F2212';
      ctx.lineWidth = 2;
      ctx.stroke();
      // Cabin / cargo
      ctx.fillStyle = '#E5B97E';
      ctx.fillRect(bx - 22, by - 14, 20, 28);
      // Mast & sail
      ctx.fillStyle = '#FAF5EB';
      ctx.beginPath();
      ctx.moveTo(bx - 10, by - 26);
      ctx.quadraticCurveTo(bx + 18, by, bx - 10, by + 26);
      ctx.fill();
      break;
    }
    case 'cart': {
      // Wooden bullock cart
      ctx.fillStyle = 'rgba(48, 30, 18, 0.2)';
      ctx.fillRect(prop.x - 24, prop.y - 12, 54, 30);
      ctx.fillStyle = '#8F5834';
      ctx.fillRect(prop.x - 22, prop.y - 12, 44, 24);
      ctx.strokeStyle = '#4B2B17';
      ctx.lineWidth = 3;
      ctx.strokeRect(prop.x - 22, prop.y - 12, 44, 24);
      // Two solid wooden wheels
      ctx.fillStyle = '#5B341C';
      ctx.fillRect(prop.x - 10, prop.y - 17, 16, 5);
      ctx.fillRect(prop.x - 10, prop.y + 12, 16, 5);
      break;
    }
    case 'pottery': {
      [
        { dx: 0, dy: 0, r: 7 },
        { dx: 11, dy: 5, r: 5.5 },
        { dx: -8, dy: 8, r: 5 },
      ].forEach((p) => {
        ctx.fillStyle = '#B94E32';
        ctx.beginPath();
        ctx.arc(prop.x + p.dx, prop.y + p.dy, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#421C11';
        ctx.beginPath();
        ctx.arc(prop.x + p.dx, prop.y + p.dy, p.r * 0.42, 0, Math.PI * 2);
        ctx.fill();
      });
      break;
    }
    case 'banner': {
      // Dholavira-inspired Indus script signboard bridging Block 8A & 6A
      ctx.fillStyle = '#4A2C1D';
      drawRoundedRect(ctx, prop.x - 36, prop.y - 14, 96, 26, 4);
      ctx.fill();
      ctx.strokeStyle = '#E0B46A';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#FAF5EB';
      ctx.font = '700 12px Georgia, serif';
      ctx.textAlign = 'center';
      // Stylized geometric Indus-inspired glyphs
      ctx.fillText('⏣  ⋔  ⏠  ⧗  ⏥', prop.x + 12, prop.y + 3);
      break;
    }
    case 'awning': {
      const w = prop.w ?? 90;
      const h = prop.h ?? 22;
      ctx.fillStyle = prop.color ?? '#B93829';
      ctx.fillRect(prop.x, prop.y, w, h);
      ctx.fillStyle = 'rgba(255, 246, 232, 0.35)';
      for (let x = prop.x; x < prop.x + w; x += 18) {
        ctx.fillRect(x, prop.y, 9, h);
      }
      break;
    }
    case 'street-label': {
      if (prop.label) {
        ctx.fillStyle = 'rgba(92, 54, 30, 0.42)';
        ctx.font = '700 11px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(prop.label, prop.x, prop.y);
      }
      break;
    }
  }
  ctx.restore();
}

function drawExit(ctx: CanvasRenderingContext2D, exit: ZoneExit, time: number): void {
  ctx.save();
  const pulse = 0.6 + Math.sin(time * 3.5) * 0.3;
  ctx.fillStyle = `rgba(43, 138, 156, ${0.22 + pulse * 0.16})`;
  drawRoundedRect(ctx, exit.x, exit.y, exit.w, exit.h, 8);
  ctx.fill();
  ctx.strokeStyle = `rgba(43, 138, 156, ${0.75 + pulse * 0.25})`;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  const cx = exit.x + exit.w / 2;
  const cy = exit.y + exit.h / 2;
  const arrow =
    exit.direction === 'west' ? '←' : exit.direction === 'east' ? '→' : exit.direction === 'north' ? '↑' : '↓';

  // Floating pill badge next to exit
  let labelX = cx;
  let labelY = cy;
  if (exit.direction === 'west') labelX = exit.x + exit.w + 88;
  if (exit.direction === 'east') labelX = exit.x - 88;
  if (exit.direction === 'north') labelY = exit.y + exit.h + 18;
  if (exit.direction === 'south') labelY = exit.y - 18;

  ctx.fillStyle = 'rgba(24, 53, 66, 0.92)';
  drawRoundedRect(ctx, labelX - 84, labelY - 13, 168, 26, 13);
  ctx.fill();
  ctx.fillStyle = '#F7FBFC';
  ctx.font = '700 10.5px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${arrow} ${exit.label}`, labelX, labelY + 4);
  ctx.restore();
}

function drawHotspot(
  ctx: CanvasRenderingContext2D,
  hotspot: Hotspot,
  discovered: boolean,
  isNearby: boolean,
  time: number
): void {
  ctx.save();
  const pulse = Math.sin(time * 4) * 3;
  const ringR = 16 + (discovered ? 0 : pulse);

  // Outer glow ring
  ctx.strokeStyle = discovered ? 'rgba(46, 133, 85, 0.85)' : 'rgba(224, 159, 62, 0.95)';
  ctx.fillStyle = discovered ? 'rgba(46, 133, 85, 0.18)' : 'rgba(242, 201, 125, 0.28)';
  ctx.lineWidth = isNearby ? 3.5 : 2.5;
  ctx.beginPath();
  ctx.arc(hotspot.x, hotspot.y, ringR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Center medallion
  ctx.fillStyle = discovered ? '#2E8555' : '#C86D2A';
  ctx.beginPath();
  ctx.arc(hotspot.x, hotspot.y, 11, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FFFDF8';
  ctx.font = '700 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(discovered ? '✓' : '★', hotspot.x, hotspot.y + 4);

  // Short label pill
  ctx.fillStyle = 'rgba(31, 42, 56, 0.88)';
  drawRoundedRect(ctx, hotspot.x - 46, hotspot.y + 18, 92, 18, 9);
  ctx.fill();
  ctx.fillStyle = '#FAF5EB';
  ctx.font = '600 10px system-ui, sans-serif';
  ctx.fillText(hotspot.shortLabel, hotspot.x, hotspot.y + 30);

  if (isNearby) {
    ctx.fillStyle = '#1C6F82';
    drawRoundedRect(ctx, hotspot.x - 66, hotspot.y - 38, 132, 22, 11);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 10.5px system-ui, sans-serif';
    ctx.fillText(`[E] Inspect ${hotspot.shortLabel}`, hotspot.x, hotspot.y - 23);
  }
  ctx.restore();
}

function drawNpc(
  ctx: CanvasRenderingContext2D,
  npc: NpcCharacter,
  talked: boolean,
  isNearby: boolean,
  time: number
): void {
  ctx.save();
  const bob = Math.sin(time * 2.6 + npc.x * 0.1) * 1.8;
  const x = npc.x;
  const y = npc.y + bob;

  // Ground shadow
  ctx.fillStyle = 'rgba(42, 26, 15, 0.28)';
  ctx.beginPath();
  ctx.ellipse(npc.x, npc.y + 18, 16, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Body tunic
  ctx.fillStyle = npc.avatarStyle.tunic;
  drawRoundedRect(ctx, x - 12, y - 4, 24, 22, 7);
  ctx.fill();
  ctx.strokeStyle = '#2B1B12';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Indus diagonal shawl
  ctx.fillStyle = npc.avatarStyle.shawl;
  ctx.beginPath();
  ctx.moveTo(x - 11, y - 3);
  ctx.lineTo(x + 11, y + 8);
  ctx.lineTo(x + 11, y + 16);
  ctx.lineTo(x - 11, y + 5);
  ctx.closePath();
  ctx.fill();

  // Head
  ctx.fillStyle = npc.avatarStyle.skin;
  ctx.beginPath();
  ctx.arc(x, y - 13, 10.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2B1B12';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Hair / headdress
  ctx.fillStyle = npc.avatarStyle.hair;
  ctx.beginPath();
  ctx.arc(x, y - 16, 10, Math.PI, Math.PI * 2);
  ctx.fill();

  if (npc.avatarStyle.accessory === 'turban') {
    ctx.fillStyle = npc.avatarStyle.shawl;
    drawRoundedRect(ctx, x - 11, y - 24, 22, 8, 4);
    ctx.fill();
  } else if (npc.avatarStyle.accessory === 'crown-band' || npc.avatarStyle.accessory === 'headband') {
    ctx.fillStyle = npc.avatarStyle.accent;
    ctx.fillRect(x - 10, y - 18, 20, 3.5);
  }

  // Eyes
  ctx.fillStyle = '#1E1410';
  ctx.beginPath();
  ctx.arc(x - 3.5, y - 12, 1.4, 0, Math.PI * 2);
  ctx.arc(x + 3.5, y - 12, 1.4, 0, Math.PI * 2);
  ctx.fill();

  // Status bubble above head
  const bubbleY = y - 36 + Math.sin(time * 4) * 2;
  ctx.fillStyle = talked ? '#2E8555' : '#C84B31';
  ctx.beginPath();
  ctx.arc(x + 14, bubbleY, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(talked ? '✓' : '!', x + 14, bubbleY + 4);

  // Name & class tag
  ctx.fillStyle = 'rgba(31, 42, 56, 0.92)';
  drawRoundedRect(ctx, x - 52, npc.y + 22, 104, 20, 10);
  ctx.fill();
  ctx.fillStyle = '#FAF5EB';
  ctx.font = '700 10.5px system-ui, sans-serif';
  ctx.fillText(npc.name, x, npc.y + 35);

  if (isNearby) {
    ctx.fillStyle = '#B93829';
    drawRoundedRect(ctx, x - 62, y - 62, 124, 22, 11);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 11px system-ui, sans-serif';
    ctx.fillText(`[E] Chat with ${npc.name}`, x, y - 47);
  }
  ctx.restore();
}

function drawPlayer(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  facingX: number,
  walkPhase: number,
  isMoving: boolean
): void {
  ctx.save();
  const bob = isMoving ? Math.abs(Math.sin(walkPhase * 10)) * 3.5 : 0;

  // Ground shadow
  ctx.fillStyle = 'rgba(25, 36, 48, 0.32)';
  ctx.beginPath();
  ctx.ellipse(x, y + 17, 15, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Sneakers (animated stride)
  const stride = isMoving ? Math.sin(walkPhase * 10) * 4 : 0;
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#1F2A38';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(x - 5 + stride, y + 15, 5, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(x + 5 - stride, y + 15, 5, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Modern explorer backpack
  const packOffset = facingX >= 0 ? -13 : 5;
  ctx.fillStyle = '#E09F3E';
  drawRoundedRect(ctx, x + packOffset, y - 5 - bob, 9, 15, 3);
  ctx.fill();
  ctx.strokeStyle = '#5A3A12';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Hoodie / Jacket
  ctx.fillStyle = '#2563EB';
  drawRoundedRect(ctx, x - 11, y - 6 - bob, 22, 20, 7);
  ctx.fill();
  ctx.strokeStyle = '#15347A';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Glowing Chrono-Tablet at hand
  const tabletX = facingX >= 0 ? x + 9 : x - 15;
  ctx.fillStyle = '#38BDF8';
  drawRoundedRect(ctx, tabletX, y + 1 - bob, 7, 9, 2);
  ctx.fill();
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Head
  ctx.fillStyle = '#E6B48F';
  ctx.beginPath();
  ctx.arc(x, y - 15 - bob, 10.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2B1B12';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Modern explorer cap
  ctx.fillStyle = '#0F766E';
  ctx.beginPath();
  ctx.arc(x, y - 18 - bob, 10.8, Math.PI, Math.PI * 2);
  ctx.fill();
  // Cap brim
  ctx.fillRect(facingX >= 0 ? x - 2 : x - 13, y - 19 - bob, 15, 3.5);

  // Eyes
  const eyeShift = facingX >= 0 ? 1.5 : -1.5;
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.arc(x - 3 + eyeShift, y - 14 - bob, 1.5, 0, Math.PI * 2);
  ctx.arc(x + 3 + eyeShift, y - 14 - bob, 1.5, 0, Math.PI * 2);
  ctx.fill();

  // "YOU" compass ring
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.75)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(x, y + 17, 19, 8.5, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

function drawBuildingPhotoBadge(ctx: CanvasRenderingContext2D, ob: RectObstacle): void {
  if (!BUILDING_PHOTOS[ob.id]) return;
  ctx.save();
  const bw = 74;
  const bh = 22;
  const bx = ob.x + ob.w - bw - 6;
  const by = ob.y + 6;

  // Soft shadow for depth
  ctx.fillStyle = 'rgba(28, 16, 8, 0.28)';
  drawRoundedRect(ctx, bx + 1.5, by + 2, bw, bh, 11);
  ctx.fill();

  // High-contrast vibrant teal pill with warm cream border
  ctx.fillStyle = '#1B6F82';
  drawRoundedRect(ctx, bx, by, bw, bh, 11);
  ctx.fill();
  ctx.strokeStyle = '#FFF5DF';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Crisp vector white camera icon (left side of pill)
  const ix = bx + 9;
  const iy = by + 6.5;
  ctx.fillStyle = '#FFFFFF';
  // Top viewfinder bump
  ctx.fillRect(ix + 3.5, iy - 2, 5, 2.5);
  // Camera body
  drawRoundedRect(ctx, ix, iy, 13, 9.5, 2);
  ctx.fill();
  // Lens cutout & glint
  ctx.fillStyle = '#1B6F82';
  ctx.beginPath();
  ctx.arc(ix + 6.5, iy + 4.8, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(ix + 6.5, iy + 4.8, 1.3, 0, Math.PI * 2);
  ctx.fill();

  // Bold crisp "PHOTO" label
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 9.5px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('PHOTO', bx + 26, by + 14.5);
  ctx.restore();
}

export const CityCanvas: React.FC<CityCanvasProps> = ({
  zoneId,
  spawnPos,
  isPaused,
  talkedNpcIds,
  discoveredHotspotIds,
  dpadVector,
  onZoneTransition,
  onOpenNpc,
  onOpenHotspot,
  onOpenBuildingPhoto,
  onNearbyChange,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const playerRef = useRef({
    x: spawnPos.x,
    y: spawnPos.y,
    facingX: 1,
    walkPhase: 0,
    targetX: null as number | null,
    targetY: null as number | null,
    pendingAction: null as { kind: 'npc'; npc: NpcCharacter } | { kind: 'hotspot'; hotspot: Hotspot } | null,
  });

  const keysRef = useRef<Set<string>>(new Set());
  const dpadRef = useRef(dpadVector);
  const pausedRef = useRef(isPaused);
  const talkedRef = useRef(talkedNpcIds);
  const discoveredRef = useRef(discoveredHotspotIds);
  const nearbyKeyRef = useRef<string | null>(null);
  const transitionCooldownRef = useRef(0);

  dpadRef.current = dpadVector;
  pausedRef.current = isPaused;
  talkedRef.current = talkedNpcIds;
  discoveredRef.current = discoveredHotspotIds;

  // Reset player position whenever zone or spawn changes
  useEffect(() => {
    playerRef.current.x = spawnPos.x;
    playerRef.current.y = spawnPos.y;
    playerRef.current.targetX = null;
    playerRef.current.targetY = null;
    playerRef.current.pendingAction = null;
    transitionCooldownRef.current = 0.45;
  }, [zoneId, spawnPos.x, spawnPos.y]);

  // Keyboard listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }
      const key = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd', ' '].includes(key)) {
        e.preventDefault();
      }
      if (pausedRef.current) return;

      if (key === 'e' || key === ' ' || key === 'enter') {
        triggerNearestInteractable();
        return;
      }
      keysRef.current.add(key);
      // Cancel click-to-walk when keyboard pressed
      playerRef.current.targetX = null;
      playerRef.current.targetY = null;
      playerRef.current.pendingAction = null;
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key.toLowerCase());
    };

    const handleBlur = () => {
      keysRef.current.clear();
    };

    const triggerNearestInteractable = () => {
      const zoneNpcs = NPCS.filter((n) => n.zoneId === zoneId);
      const zoneHotspots = HOTSPOTS.filter((h) => h.zoneId === zoneId);
      const px = playerRef.current.x;
      const py = playerRef.current.y;

      let closestNpc: NpcCharacter | null = null;
      let closestNpcDist = INTERACT_DISTANCE;
      for (const npc of zoneNpcs) {
        const dist = Math.hypot(npc.x - px, npc.y - py);
        if (dist < closestNpcDist) {
          closestNpcDist = dist;
          closestNpc = npc;
        }
      }
      if (closestNpc) {
        onOpenNpc(closestNpc);
        return;
      }

      let closestHotspot: Hotspot | null = null;
      let closestHotspotDist = INTERACT_DISTANCE;
      for (const hs of zoneHotspots) {
        const dist = Math.hypot(hs.x - px, hs.y - py);
        if (dist < closestHotspotDist) {
          closestHotspotDist = dist;
          closestHotspot = hs;
        }
      }
      if (closestHotspot) {
        onOpenHotspot(closestHotspot);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, [zoneId, onOpenNpc, onOpenHotspot]);

  // Main 60fps animation & simulation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let lastTime = performance.now();
    const zone: CityZone = CITY_ZONES[zoneId];
    const zoneNpcs = NPCS.filter((n) => n.zoneId === zoneId);
    const zoneHotspots = HOTSPOTS.filter((h) => h.zoneId === zoneId);

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const timeSec = now / 1000;

      if (transitionCooldownRef.current > 0) {
        transitionCooldownRef.current = Math.max(0, transitionCooldownRef.current - dt);
      }

      const p = playerRef.current;
      let moveX = 0;
      let moveY = 0;

      if (!pausedRef.current) {
        const keys = keysRef.current;
        if (keys.has('w') || keys.has('arrowup')) moveY -= 1;
        if (keys.has('s') || keys.has('arrowdown')) moveY += 1;
        if (keys.has('a') || keys.has('arrowleft')) moveX -= 1;
        if (keys.has('d') || keys.has('arrowright')) moveX += 1;

        if (moveX === 0 && moveY === 0 && (dpadRef.current.dx !== 0 || dpadRef.current.dy !== 0)) {
          moveX = dpadRef.current.dx;
          moveY = dpadRef.current.dy;
          p.targetX = null;
          p.targetY = null;
          p.pendingAction = null;
        }

        if (moveX === 0 && moveY === 0 && p.targetX !== null && p.targetY !== null) {
          const dx = p.targetX - p.x;
          const dy = p.targetY - p.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 10) {
            p.targetX = null;
            p.targetY = null;
            if (p.pendingAction) {
              const act = p.pendingAction;
              p.pendingAction = null;
              if (act.kind === 'npc') onOpenNpc(act.npc);
              if (act.kind === 'hotspot') onOpenHotspot(act.hotspot);
            }
          } else {
            moveX = dx / dist;
            moveY = dy / dist;
          }
        }
      }

      const isMoving = moveX !== 0 || moveY !== 0;
      if (isMoving) {
        const len = Math.hypot(moveX, moveY) || 1;
        const nx = (moveX / len) * PLAYER_SPEED * dt;
        const ny = (moveY / len) * PLAYER_SPEED * dt;

        if (Math.abs(nx) > 0.1) {
          p.facingX = nx > 0 ? 1 : -1;
        }

        // Slide collision X then Y
        const tryX = clamp(p.x + nx, PLAYER_RADIUS, WORLD_WIDTH - PLAYER_RADIUS);
        const hitsX = zone.obstacles.some((ob) => circleIntersectsRect(tryX, p.y, PLAYER_RADIUS, ob));
        if (!hitsX) {
          p.x = tryX;
        } else if (p.targetX !== null) {
          p.targetX = null;
          p.targetY = null;
        }

        const tryY = clamp(p.y + ny, PLAYER_RADIUS, WORLD_HEIGHT - PLAYER_RADIUS);
        const hitsY = zone.obstacles.some((ob) => circleIntersectsRect(p.x, tryY, PLAYER_RADIUS, ob));
        if (!hitsY) {
          p.y = tryY;
        } else if (p.targetY !== null) {
          p.targetX = null;
          p.targetY = null;
        }

        p.walkPhase += dt;

        // Check pending action proximity early
        if (p.pendingAction) {
          const tx = p.pendingAction.kind === 'npc' ? p.pendingAction.npc.x : p.pendingAction.hotspot.x;
          const ty = p.pendingAction.kind === 'npc' ? p.pendingAction.npc.y : p.pendingAction.hotspot.y;
          if (Math.hypot(tx - p.x, ty - p.y) <= INTERACT_DISTANCE - 10) {
            const act = p.pendingAction;
            p.pendingAction = null;
            p.targetX = null;
            p.targetY = null;
            if (act.kind === 'npc') onOpenNpc(act.npc);
            if (act.kind === 'hotspot') onOpenHotspot(act.hotspot);
          }
        }

        // Check zone exits
        if (transitionCooldownRef.current <= 0) {
          for (const exit of zone.exits) {
            if (pointInExit(p.x, p.y, exit)) {
              transitionCooldownRef.current = 0.6;
              keysRef.current.clear();
              onZoneTransition(exit.targetZone, exit.spawnX, exit.spawnY);
              break;
            }
          }
        }
      }

      // Compute nearest interactable for HUD & prompt
      let nearest: NearbyInteractable | null = null;
      let bestDist = INTERACT_DISTANCE;
      for (const npc of zoneNpcs) {
        const d = Math.hypot(npc.x - p.x, npc.y - p.y);
        if (d < bestDist) {
          bestDist = d;
          nearest = { kind: 'npc', id: npc.id, label: `Chat with ${npc.name}`, sublabel: npc.socialClass };
        }
      }
      if (!nearest) {
        for (const hs of zoneHotspots) {
          const d = Math.hypot(hs.x - p.x, hs.y - p.y);
          if (d < bestDist) {
            bestDist = d;
            nearest = { kind: 'hotspot', id: hs.id, label: `Inspect ${hs.shortLabel}`, sublabel: hs.category };
          }
        }
      }

      const nextKey = nearest ? `${nearest.kind}:${nearest.id}` : null;
      if (nextKey !== nearbyKeyRef.current) {
        nearbyKeyRef.current = nextKey;
        onNearbyChange(nearest);
      }

      // === RENDER SCENE ===
      ctx.clearRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

      // Sun-baked ground base
      ctx.fillStyle = zone.groundColor;
      ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

      // Subtle grid paving texture
      ctx.strokeStyle = 'rgba(138, 96, 56, 0.11)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < WORLD_WIDTH; gx += 40) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, WORLD_HEIGHT);
        ctx.stroke();
      }
      for (let gy = 0; gy < WORLD_HEIGHT; gy += 40) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(WORLD_WIDTH, gy);
        ctx.stroke();
      }

      // Major thoroughfare street bands
      ctx.fillStyle = zone.streetColor;
      ctx.fillRect(0, 232, WORLD_WIDTH, 126);
      if (zoneId === 'crossroads') {
        ctx.fillRect(740, 0, 120, WORLD_HEIGHT);
        ctx.fillRect(390, 232, 145, 348);
      } else if (zoneId === 'river-docks') {
        ctx.fillRect(470, 232, 175, 348);
      } else if (zoneId === 'indus-farmlands') {
        ctx.fillRect(465, 0, 175, 290);
      } else if (zoneId === 'block1-workshop') {
        ctx.fillRect(395, 0, 155, WORLD_HEIGHT);
      } else if (zoneId === 'hr-neighborhood') {
        ctx.fillRect(435, 165, 115, 415);
      } else if (zoneId === 'great-bath' || zoneId === 'pillared-hall') {
        ctx.fillRect(350, 0, 175, WORLD_HEIGHT);
      }

      // Ambient props under buildings (drains, steps, labels)
      for (const prop of zone.props) {
        if (prop.kind === 'drain-channel' || prop.kind === 'steps' || prop.kind === 'street-label') {
          drawProp(ctx, prop, timeSec);
        }
      }

      // Zone exits
      for (const exit of zone.exits) {
        drawExit(ctx, exit, timeSec);
      }

      // Obstacles & architecture
      for (const ob of zone.obstacles) {
        drawObstacle(ctx, ob, timeSec);
        drawBuildingPhotoBadge(ctx, ob);
      }

      // Ambient props above ground (palms, boats, carts, banners, pottery, awnings)
      for (const prop of zone.props) {
        if (prop.kind !== 'drain-channel' && prop.kind !== 'steps' && prop.kind !== 'street-label') {
          drawProp(ctx, prop, timeSec);
        }
      }

      // Click-to-walk destination ring
      if (p.targetX !== null && p.targetY !== null) {
        ctx.save();
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(p.targetX, p.targetY, 10 + Math.sin(timeSec * 6) * 3, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Archaeological hotspots
      for (const hs of zoneHotspots) {
        const discovered = discoveredRef.current.includes(hs.id);
        const isNear = nearest?.kind === 'hotspot' && nearest.id === hs.id;
        drawHotspot(ctx, hs, discovered, isNear, timeSec);
      }

      // Depth-sorted characters (NPCs + Modern Traveler)
      const actors: Array<{ y: number; draw: () => void }> = [
        {
          y: p.y,
          draw: () => drawPlayer(ctx, p.x, p.y, p.facingX, p.walkPhase, isMoving),
        },
        ...zoneNpcs.map((npc) => ({
          y: npc.y,
          draw: () =>
            drawNpc(
              ctx,
              npc,
              talkedRef.current.includes(npc.id),
              nearest?.kind === 'npc' && nearest.id === npc.id,
              timeSec
            ),
        })),
      ];
      actors.sort((a, b) => a.y - b.y);
      actors.forEach((a) => a.draw());

      // Warm Indus sunlight border vignette
      const vig = ctx.createRadialGradient(
        WORLD_WIDTH / 2,
        WORLD_HEIGHT / 2,
        WORLD_HEIGHT * 0.42,
        WORLD_WIDTH / 2,
        WORLD_HEIGHT / 2,
        WORLD_WIDTH * 0.65
      );
      vig.addColorStop(0, 'rgba(255, 244, 214, 0)');
      vig.addColorStop(1, 'rgba(66, 38, 18, 0.16)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

      animId = requestAnimationFrame(step);
    };

    animId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animId);
  }, [zoneId, onZoneTransition, onOpenNpc, onOpenHotspot, onNearbyChange]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (isPaused) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = WORLD_WIDTH / rect.width;
    const scaleY = WORLD_HEIGHT / rect.height;
    const clickX = (e.clientX - rect.left) * scaleX;
    const clickY = (e.clientY - rect.top) * scaleY;

    const p = playerRef.current;
    const zoneNpcs = NPCS.filter((n) => n.zoneId === zoneId);
    const zoneHotspots = HOTSPOTS.filter((h) => h.zoneId === zoneId);

    // Did user click an NPC?
    for (const npc of zoneNpcs) {
      if (Math.hypot(clickX - npc.x, clickY - npc.y) <= 34) {
        if (Math.hypot(p.x - npc.x, p.y - npc.y) <= INTERACT_DISTANCE + 15) {
          onOpenNpc(npc);
        } else {
          p.targetX = npc.x;
          p.targetY = npc.y + 34;
          p.pendingAction = { kind: 'npc', npc };
        }
        return;
      }
    }

    // Did user click a Hotspot?
    for (const hs of zoneHotspots) {
      if (Math.hypot(clickX - hs.x, clickY - hs.y) <= 28) {
        if (Math.hypot(p.x - hs.x, p.y - hs.y) <= INTERACT_DISTANCE + 15) {
          onOpenHotspot(hs);
        } else {
          p.targetX = hs.x;
          p.targetY = hs.y;
          p.pendingAction = { kind: 'hotspot', hotspot: hs };
        }
        return;
      }
    }

    // Did user click a photographed building (e.g., Courtyard House, Artisan Home, Block 9, Block 6 Shops, Hostel)?
    const zone = CITY_ZONES[zoneId];
    for (const ob of zone.obstacles) {
      if (
        BUILDING_PHOTOS[ob.id] &&
        clickX >= ob.x &&
        clickX <= ob.x + ob.w &&
        clickY >= ob.y &&
        clickY <= ob.y + ob.h
      ) {
        onOpenBuildingPhoto(ob.id);
        return;
      }
    }

    // Otherwise walk toward clicked point
    p.targetX = clamp(clickX, PLAYER_RADIUS, WORLD_WIDTH - PLAYER_RADIUS);
    p.targetY = clamp(clickY, PLAYER_RADIUS, WORLD_HEIGHT - PLAYER_RADIUS);
    p.pendingAction = null;
  };

  return (
    <canvas
      ref={canvasRef}
      width={WORLD_WIDTH}
      height={WORLD_HEIGHT}
      className="city-canvas"
      onClick={handleCanvasClick}
      aria-label={`Interactive map of ${CITY_ZONES[zoneId].name}. Use WASD, arrow keys, or click to walk and explore.`}
    />
  );
};
