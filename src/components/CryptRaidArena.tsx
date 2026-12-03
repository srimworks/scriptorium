import React, { useEffect, useRef } from 'react';
import {
  ALTAR_POS,
  ARENA_HEIGHT,
  ARENA_WIDTH,
  getWardStats,
  getWaveProgress,
  STAGE_CONFIGS,
  WARD_BLUEPRINTS,
} from '../game/raidKernel';
import type { RaidState, WardKind } from '../game/raidTypes';
import type { UndeadArchetype } from '../types/necro';

interface CryptRaidArenaProps {
  raid: RaidState;
  placingWardKind: WardKind | null;
  showHeatmap: boolean;
  onSelectSlot: (slotId: string) => void;
  onClickEnemy: (enemyId: string) => void;
  onHarvestPumpkin: (pumpkinId: string) => void;
}

const ARCHETYPE_SPRITE: Record<UndeadArchetype, string> = {
  'zombie-export': 'zombie-crawler',
  'phantom-dependency': 'phantom-wraith',
  'frankenstein-monster': 'frankenstein-golem',
  'fossil-ritual': 'fossil-lich',
};

const ARCHETYPE_COLOR: Record<UndeadArchetype, string> = {
  'zombie-export': '#2AF598',
  'phantom-dependency': '#9D4EDD',
  'frankenstein-monster': '#FF9E00',
  'fossil-ritual': '#FF3366',
};

const SPRITE_KEYS = [
  'zombie-crawler',
  'phantom-wraith',
  'frankenstein-golem',
  'fossil-lich',
  'ward-treeshake',
  'ward-ballista',
  'ward-tesla',
  'ward-lantern',
] as const;

function drawJackOLantern(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  ready: boolean,
  timeMs: number,
) {
  const flicker = 0.85 + Math.sin(timeMs * 0.015 + x) * 0.15;
  // Warm candle halo
  if (ready) {
    const halo = ctx.createRadialGradient(x, y, 4, x, y, 42 * flicker);
    halo.addColorStop(0, 'rgba(255, 145, 0, 0.45)');
    halo.addColorStop(1, 'rgba(255, 145, 0, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(x, y, 42 * flicker, 0, Math.PI * 2);
    ctx.fill();
  }

  // Stem
  ctx.fillStyle = '#3F6212';
  ctx.fillRect(x - 2.5, y - 19, 5, 7);

  // Pumpkin body
  ctx.fillStyle = ready ? '#EA580C' : '#431407';
  ctx.beginPath();
  ctx.ellipse(x, y, 17, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = ready ? '#FDBA74' : '#7C2D12';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Glowing carved eyes & grin
  ctx.fillStyle = ready ? '#FEF08A' : '#1C1917';
  ctx.beginPath();
  ctx.moveTo(x - 8, y - 3);
  ctx.lineTo(x - 4, y - 7);
  ctx.lineTo(x - 2, y - 2);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(x + 8, y - 3);
  ctx.lineTo(x + 4, y - 7);
  ctx.lineTo(x + 2, y - 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(x, y + 3, 7, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.lineWidth = 2;
  ctx.strokeStyle = ready ? '#FEF08A' : '#1C1917';
  ctx.stroke();

  if (ready) {
    ctx.font = '700 9px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FDE047';
    ctx.fillText('+20✦', x, y - 22);
  }
}

function drawBat(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, flapPhase: number) {
  const wingY = Math.sin(flapPhase) * 8 * scale;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#090B12';
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.35)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-8 * scale, -7 * scale + wingY, -16 * scale, wingY);
  ctx.quadraticCurveTo(-8 * scale, 4 * scale, 0, 2 * scale);
  ctx.quadraticCurveTo(8 * scale, 4 * scale, 16 * scale, wingY);
  ctx.quadraticCurveTo(8 * scale, -7 * scale + wingY, 0, 0);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export const CryptRaidArena: React.FC<CryptRaidArenaProps> = ({
  raid,
  placingWardKind,
  showHeatmap,
  onSelectSlot,
  onClickEnemy,
  onHarvestPumpkin,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const spritesRef = useRef<Record<string, HTMLImageElement>>({});
  const hoverPosRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    SPRITE_KEYS.forEach((key) => {
      const img = new Image();
      img.src = `./assets/art/${key}.webp`;
      spritesRef.current[key] = img;
    });
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(ARENA_WIDTH * dpr);
    const targetH = Math.round(ARENA_HEIGHT * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const stageCfg = STAGE_CONFIGS[raid.stageTheme];
    const t = raid.elapsedMs;

    ctx.save();
    ctx.scale(dpr, dpr);

    if (raid.screenShakeMs > 0) {
      const mag = Math.min(8, (raid.screenShakeMs / 250) * 7);
      ctx.translate(Math.sin(t * 0.09) * mag, Math.cos(t * 0.11) * mag);
    }

    // 1. Biome-Specific Atmospheric Sky & Courtyard Ground
    const bgGrad = ctx.createRadialGradient(580, 340, 80, 600, 340, 760);
    if (raid.stageTheme === 'nightmare') {
      bgGrad.addColorStop(0, '#1E0C15');
      bgGrad.addColorStop(0.6, '#10070D');
      bgGrad.addColorStop(1, '#060306');
    } else if (raid.stageTheme === 'veteran') {
      bgGrad.addColorStop(0, '#151029');
      bgGrad.addColorStop(0.6, '#0B091A');
      bgGrad.addColorStop(1, '#05040D');
    } else {
      bgGrad.addColorStop(0, '#131A24');
      bgGrad.addColorStop(0.6, '#0B0F17');
      bgGrad.addColorStop(1, '#06070B');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, ARENA_WIDTH, ARENA_HEIGHT);

    // Giant Biome Moon in the upper-right sky
    const moonX = 1040;
    const moonY = 92;
    const moonGlow = ctx.createRadialGradient(moonX, moonY, 18, moonX, moonY, 150);
    moonGlow.addColorStop(0, `${stageCfg.moonColor}55`);
    moonGlow.addColorStop(0.45, `${stageCfg.moonColor}18`);
    moonGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = moonGlow;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 150, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = stageCfg.moonColor;
    ctx.globalAlpha = 0.28;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Subtle cobblestone grid
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.04)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= ARENA_WIDTH; x += 60) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, ARENA_HEIGHT);
      ctx.stroke();
    }
    for (let y = 0; y <= ARENA_HEIGHT; y += 60) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(ARENA_WIDTH, y);
      ctx.stroke();
    }

    // 2. Stage-Specific Crypt Lanes (2-Lane, Figure-8 Vortex, or 3-Lane Siege!)
    stageCfg.lanes.forEach((lanePts) => {
      ctx.beginPath();
      ctx.moveTo(lanePts[0].x, lanePts[0].y);
      for (let i = 1; i < lanePts.length; i++) {
        ctx.lineTo(lanePts[i].x, lanePts[i].y);
      }
      ctx.strokeStyle = 'rgba(212, 175, 55, 0.16)';
      ctx.lineWidth = 52;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();

      ctx.strokeStyle = '#141925';
      ctx.lineWidth = 44;
      ctx.stroke();

      ctx.save();
      ctx.setLineDash([12, 22]);
      ctx.lineDashOffset = -(t * 0.04);
      ctx.strokeStyle = stageCfg.laneColor;
      ctx.lineWidth = 2.6;
      ctx.stroke();
      ctx.restore();

      // Glowing Crypt Spawner Portal on left
      const gate = lanePts[0];
      const gateGlow = ctx.createRadialGradient(gate.x, gate.y, 4, gate.x, gate.y, 38);
      gateGlow.addColorStop(0, stageCfg.laneColor);
      gateGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = gateGlow;
      ctx.beginPath();
      ctx.arc(gate.x, gate.y, 38, 0, Math.PI * 2);
      ctx.fill();
    });

    // Veteran Exclusive: Swirling Central Arcane Rift Vortex at (560, 340)
    if (raid.stageTheme === 'veteran') {
      ctx.save();
      ctx.translate(560, 340);
      ctx.rotate(t * 0.0025);
      for (let r = 0; r < 3; r++) {
        ctx.beginPath();
        ctx.arc(0, 0, 26 + r * 14, r * 1.2, r * 1.2 + Math.PI * 1.3);
        ctx.strokeStyle = `rgba(192, 132, 252, ${0.55 - r * 0.14})`;
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }
      ctx.restore();
    }

    // 3. Initiate Exclusive: Clickable Glowing Jack-o'-Lanterns!
    raid.pumpkins.forEach((pk) => {
      drawJackOLantern(ctx, pk.x, pk.y, pk.ready, t);
    });

    // 4. Optional Coverage Heatmap
    if (showHeatmap) {
      raid.slots.forEach((slot) => {
        if (!slot.ward) return;
        const bp = WARD_BLUEPRINTS[slot.ward.kind];
        const stats = getWardStats(slot.ward);
        ctx.beginPath();
        ctx.arc(slot.x, slot.y, stats.range, 0, Math.PI * 2);
        ctx.fillStyle = `${bp.accentColor}16`;
        ctx.fill();
        ctx.strokeStyle = `${bp.accentColor}55`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });
    }

    // 5. Production `main` Branch Sanctuary Altar
    const hpRatio = raid.sanctuaryHp / raid.maxSanctuaryHp;
    const altarColor = hpRatio > 0.5 ? '#2AF598' : hpRatio > 0.25 ? '#FF9E00' : '#FF3366';
    const altarPulse = 1 + Math.sin(t * 0.004) * 0.07;

    const altarGlow = ctx.createRadialGradient(ALTAR_POS.x, ALTAR_POS.y, 8, ALTAR_POS.x, ALTAR_POS.y, 80 * altarPulse);
    altarGlow.addColorStop(0, `${altarColor}58`);
    altarGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = altarGlow;
    ctx.beginPath();
    ctx.arc(ALTAR_POS.x, ALTAR_POS.y, 80 * altarPulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(ALTAR_POS.x, ALTAR_POS.y, 40, 0, Math.PI * 2);
    ctx.fillStyle = '#151A24';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = altarColor;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(ALTAR_POS.x, ALTAR_POS.y, 48, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * hpRatio);
    ctx.strokeStyle = altarColor;
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = '#F8FAFC';
    ctx.font = '700 12px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('main', ALTAR_POS.x, ALTAR_POS.y - 3);
    ctx.fillStyle = altarColor;
    ctx.font = '700 11px "JetBrains Mono", monospace';
    ctx.fillText(`${raid.sanctuaryHp}%`, ALTAR_POS.x, ALTAR_POS.y + 13);

    // 6. Tactical Ward Pedestals & Placed Wards
    const hover = hoverPosRef.current;
    raid.slots.forEach((slot) => {
      const isSelected = raid.selectedSlotId === slot.id;
      const isHovered = hover ? Math.hypot(hover.x - slot.x, hover.y - slot.y) <= 30 : false;

      if (!slot.ward) {
        ctx.beginPath();
        ctx.arc(slot.x, slot.y, 24, 0, Math.PI * 2);
        ctx.fillStyle = isHovered && placingWardKind ? 'rgba(42, 245, 152, 0.16)' : 'rgba(21, 26, 36, 0.85)';
        ctx.fill();
        ctx.lineWidth = isSelected || (isHovered && placingWardKind) ? 2 : 1.25;
        ctx.strokeStyle =
          isHovered && placingWardKind ? '#2AF598' : isSelected ? '#D4AF37' : 'rgba(212, 175, 55, 0.32)';
        ctx.stroke();

        ctx.strokeStyle = 'rgba(212, 175, 55, 0.45)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(slot.x - 6, slot.y);
        ctx.lineTo(slot.x + 6, slot.y);
        ctx.moveTo(slot.x, slot.y - 6);
        ctx.lineTo(slot.x, slot.y + 6);
        ctx.stroke();

        if (isHovered && placingWardKind) {
          const bp = WARD_BLUEPRINTS[placingWardKind];
          ctx.beginPath();
          ctx.arc(slot.x, slot.y, bp.baseRange, 0, Math.PI * 2);
          ctx.strokeStyle = `${bp.accentColor}66`;
          ctx.setLineDash([6, 6]);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      } else {
        const ward = slot.ward;
        const bp = WARD_BLUEPRINTS[ward.kind];
        const stats = getWardStats(ward);

        if (isSelected || isHovered) {
          ctx.beginPath();
          ctx.arc(slot.x, slot.y, stats.range, 0, Math.PI * 2);
          ctx.fillStyle = `${bp.accentColor}12`;
          ctx.fill();
          ctx.strokeStyle = `${bp.accentColor}77`;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(slot.x, slot.y + 6, 26, 0, Math.PI * 2);
        ctx.fillStyle = `${bp.accentColor}20`;
        ctx.fill();
        ctx.strokeStyle = isSelected ? '#FDE047' : `${bp.accentColor}88`;
        ctx.lineWidth = isSelected ? 2.5 : 1.5;
        ctx.stroke();

        const img = spritesRef.current[bp.spriteKey];
        const scale = 1 + ward.recoil * 0.14;
        const size = 62 * scale;
        if (img && img.complete && img.naturalWidth > 0) {
          ctx.drawImage(img, slot.x - size / 2, slot.y - size / 2 - 8, size, size);
        }

        ctx.fillStyle = '#07080C';
        ctx.fillRect(slot.x - 16, slot.y + 18, 32, 13);
        ctx.strokeStyle = '#D4AF37';
        ctx.lineWidth = 1;
        ctx.strokeRect(slot.x - 16, slot.y + 18, 32, 13);
        ctx.fillStyle = '#FDE047';
        ctx.font = '700 9px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`LV.${ward.level}`, slot.x, slot.y + 27.5);
      }
    });

    // 7. Undead AST Monsters
    raid.enemies.forEach((enemy) => {
      if (!enemy.alive) return;
      const color = ARCHETYPE_COLOR[enemy.finding.archetype];
      const spriteKey = ARCHETYPE_SPRITE[enemy.finding.archetype];
      const img = spritesRef.current[spriteKey];
      const bob = Math.sin(t * 0.008 + enemy.pathProgress * 22) * 3;
      const size = enemy.isBoss ? 78 : 54;

      ctx.beginPath();
      ctx.ellipse(enemy.x, enemy.y + size * 0.34, size * 0.32, size * 0.14, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
      ctx.fill();

      if (enemy.isBoss) {
        ctx.beginPath();
        ctx.arc(enemy.x, enemy.y, 44, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255, 158, 0, 0.65)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      ctx.save();
      if (enemy.hitFlashMs > 0) ctx.filter = 'brightness(2.1)';
      else if (enemy.frozenMs > 0) ctx.filter = 'hue-rotate(160deg) brightness(1.3)';
      if (img && img.complete && img.naturalWidth > 0) {
        ctx.drawImage(img, enemy.x - size / 2, enemy.y - size / 2 + bob, size, size);
      }
      ctx.restore();

      const barW = enemy.isBoss ? 66 : 44;
      const barY = enemy.y - size * 0.56 + bob;
      ctx.fillStyle = 'rgba(7, 8, 12, 0.85)';
      ctx.fillRect(enemy.x - barW / 2, barY, barW, 5);
      ctx.fillStyle = enemy.frozenMs > 0 ? '#38BDF8' : color;
      ctx.fillRect(enemy.x - barW / 2, barY, barW * Math.max(0, enemy.hp / enemy.maxHp), 5);

      const label =
        enemy.finding.symbolName.length > 18
          ? `${enemy.finding.symbolName.slice(0, 16)}…`
          : enemy.finding.symbolName;
      ctx.font = '600 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(7, 8, 12, 0.78)';
      const tw = ctx.measureText(label).width + 10;
      ctx.fillRect(enemy.x - tw / 2, barY - 15, tw, 13);
      ctx.fillStyle = '#F1F5F9';
      ctx.fillText(label, enemy.x, barY - 5.5);
    });

    // 8. Projectiles, Particles & Floating Damage
    raid.projectiles.forEach((p) => {
      const cx = p.fromX + (p.toX - p.fromX) * p.progress;
      const cy = p.fromY + (p.toY - p.fromY) * p.progress;
      ctx.beginPath();
      ctx.moveTo(p.fromX, p.fromY);
      ctx.lineTo(cx, cy);
      ctx.strokeStyle = p.color;
      ctx.lineWidth = p.isCrit ? 3.5 : 2.2;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, p.isCrit ? 5 : 3.5, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
    });

    raid.particles.forEach((pt) => {
      ctx.globalAlpha = Math.max(0, pt.lifeMs / pt.maxLifeMs);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    raid.floatingTexts.forEach((ft) => {
      ctx.globalAlpha = Math.max(0, ft.lifeMs / ft.maxLifeMs);
      ctx.font = ft.isCrit ? '800 15px "JetBrains Mono", monospace' : '700 12px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
    });
    ctx.globalAlpha = 1;

    // 9. ALL-TIME LIVING HALLOWEEN ATMOSPHERE: Drifting Fog, Rising Embers, Swooping Bats & Lightning!
    for (let i = 0; i < 4; i++) {
      const fx = ((t * (0.018 + i * 0.005) + i * 340) % (ARENA_WIDTH + 400)) - 200;
      const fy = 120 + i * 145;
      const fog = ctx.createRadialGradient(fx, fy, 10, fx, fy, 220);
      fog.addColorStop(0, stageCfg.fogColor);
      fog.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = fog;
      ctx.beginPath();
      ctx.arc(fx, fy, 220, 0, Math.PI * 2);
      ctx.fill();
    }

    // Rising glowing embers / ghost wisps
    for (let i = 0; i < 18; i++) {
      const ex = (i * 73 + Math.sin(t * 0.001 + i) * 36 + ARENA_WIDTH) % ARENA_WIDTH;
      const ey = ARENA_HEIGHT - ((t * (0.032 + (i % 4) * 0.01) + i * 95) % ARENA_HEIGHT);
      ctx.fillStyle = stageCfg.moonColor;
      ctx.globalAlpha = 0.25 + 0.35 * Math.sin(t * 0.006 + i);
      ctx.beginPath();
      ctx.arc(ex, ey, 1.8 + (i % 2), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Swooping Vampire Bat Flock
    for (let b = 0; b < 7; b++) {
      const bx = ((t * (0.08 + (b % 3) * 0.025) + b * 210) % (ARENA_WIDTH + 160)) - 80;
      const by = 70 + b * 68 + Math.sin(t * 0.004 + b * 1.7) * 26;
      drawBat(ctx, bx, by, 0.75 + (b % 3) * 0.22, t * 0.02 + b * 1.3);
    }

    // Periodic Forked Lightning Flash
    if (raid.lightningFlashMs > 0) {
      const flashAlpha = (raid.lightningFlashMs / 260) * 0.34;
      ctx.fillStyle = `rgba(226, 232, 240, ${flashAlpha})`;
      ctx.fillRect(0, 0, ARENA_WIDTH, ARENA_HEIGHT);

      ctx.strokeStyle = `rgba(255, 255, 255, ${flashAlpha * 2.5})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(760, 0);
      ctx.lineTo(730, 120);
      ctx.lineTo(775, 190);
      ctx.lineTo(710, 320);
      ctx.stroke();
    }

    ctx.restore();
  }, [raid, placingWardKind, showHeatmap]);

  const toArenaCoords = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * ARENA_WIDTH,
      y: ((e.clientY - rect.top) / rect.height) * ARENA_HEIGHT,
    };
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { x, y } = toArenaCoords(e);
    const touchBoost = e.pointerType === 'touch' ? 14 : 0;

    // 1. Check clickable Harvest Pumpkins (Initiate Stage Mechanic!)
    const hitPumpkin = raid.pumpkins.find(
      (pk) => pk.ready && Math.hypot(pk.x - x, pk.y - y) <= 28 + touchBoost,
    );
    if (hitPumpkin) {
      onHarvestPumpkin(hitPumpkin.id);
      return;
    }

    // 2. Check living enemies (manual Silver Diff-Stake!)
    const hitEnemy = raid.enemies.find(
      (en) => en.alive && Math.hypot(en.x - x, en.y - y) <= (en.isBoss ? 44 : 30) + touchBoost,
    );
    if (hitEnemy) {
      onClickEnemy(hitEnemy.id);
      return;
    }

    // 3. Check tactical ward pedestals
    const hitSlot = raid.slots.find((s) => Math.hypot(s.x - x, s.y - y) <= 32 + touchBoost);
    if (hitSlot) {
      onSelectSlot(hitSlot.id);
    }
  };

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#06070B] p-2">
      {/* Boss / Wave Threat Banner — non-blocking overlay, only shown when a Frankenstein Boss is alive */}
      <BossWaveThreatBanner raid={raid} />
      <canvas
        ref={canvasRef}
        onPointerDown={handleCanvasPointerDown}
        onMouseMove={(e) => {
          hoverPosRef.current = toArenaCoords(e);
        }}
        onMouseLeave={() => {
          hoverPosRef.current = null;
        }}
        className="h-full w-full cursor-crosshair object-contain rounded-2xl border border-[#D4AF37]/20 shadow-[0_24px_80px_rgba(0,0,0,0.85)]"
        style={{ aspectRatio: `${ARENA_WIDTH} / ${ARENA_HEIGHT}` }}
      />
    </div>
  );
};

// ─── Boss / Wave Threat Banner ────────────────────────────────────────────────
// Non-blocking: pointer-events-none, sits top-centre of the arena overlay.

function BossWaveThreatBanner({ raid }: { raid: RaidState }): React.JSX.Element | null {
  const { remainingInWave, totalInWave, bossAlive } = getWaveProgress(raid);
  if (raid.phase !== 'active' || !bossAlive) return null;

  const cleared = totalInWave - remainingInWave;
  const pct = totalInWave > 0 ? Math.round((cleared / totalInWave) * 100) : 0;

  return (
    <div
      className="pointer-events-none absolute left-1/2 top-3 z-20 -translate-x-1/2"
      aria-live="polite"
      aria-label="Frankenstein Boss threat banner"
    >
      <div
        className="flex items-center gap-2.5 rounded-2xl border px-4 py-2 shadow-lg backdrop-blur-sm"
        style={{
          borderColor: 'rgba(255,158,0,0.55)',
          background: 'rgba(10,8,4,0.82)',
        }}
      >
        {/* Animated amber pulse dot */}
        <span
          className="relative flex h-2.5 w-2.5 shrink-0"
          aria-hidden="true"
        >
          <span
            className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-75"
            style={{ backgroundColor: '#FF9E00' }}
          />
          <span
            className="relative inline-flex h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: '#FF9E00' }}
          />
        </span>

        <div className="min-w-0">
          <p
            className="text-xs font-bold tracking-wide"
            style={{ color: '#FF9E00', fontFamily: 'Cinzel, Georgia, serif' }}
          >
            ⚡ FRANKENSTEIN BOSS INCOMING
          </p>
          <p className="mt-0.5 text-[10px]" style={{ color: '#9CA6BA' }}>
            Wave {raid.currentWave} — {remainingInWave}/{totalInWave} remaining
          </p>
        </div>

        {/* Progress bar */}
        <div
          className="ml-2 h-1.5 w-24 shrink-0 overflow-hidden rounded-full"
          style={{ backgroundColor: 'rgba(255,158,0,0.15)' }}
          aria-hidden="true"
        >
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${pct}%`, backgroundColor: '#FF9E00' }}
          />
        </div>
        <span
          className="shrink-0 text-[10px] font-mono font-bold"
          style={{ color: '#FDE047' }}
        >
          {pct}%
        </span>
      </div>
    </div>
  );
}
