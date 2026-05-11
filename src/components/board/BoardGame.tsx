import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '../../store/gameStore';
import { BoardSpaceComponent, NORMAL_EDGE, CORNER_SIZE, BOARD_SIDE } from './BoardSpace';
import { boardSpaces } from '../../data/boardSpaces';
import type { BoardSpace } from '../../types';

// ─── Board ────────────────────────────────────────────────────────────────────
export function BoardGame() {
  const { players, properties, selectSpace } = useGameStore();

  const getOwnership = (id: number) => properties.find(p => p.spaceId === id);
  const getOwner     = (id: number) => {
    const ow = getOwnership(id);
    return ow ? players.find(p => p.id === ow.ownerId) : undefined;
  };
  const renderSpace  = (space: BoardSpace, side: 'bottom' | 'right' | 'top' | 'left') => (
    <BoardSpaceComponent
      key={space.id}
      space={space}
      players={players}
      ownership={getOwnership(space.id)}
      ownerPlayer={getOwner(space.id)}
      isCurrentPlayerHere={players.some(p => p.position === space.id && !p.isBankrupt)}
      onClick={() => selectSpace(space)}
      side={side}
    />
  );

  // ── Space groups ─────────────────────────────────────────────────────────
  // Board has 48 spaces: 4 corners + 11 normal per side
  // Bottom row  : 0-12  (13 spaces: corner + 11 normal + corner)
  // Right col   : 13-24 (12 spaces: 11 normal + TR corner)
  // Top row     : 25-36 (12 spaces: TL corner + 11 normal, displayed L→R reversed)
  // Left col    : 37-47 (11 spaces: all normal)

  const cornerBL = boardSpaces[0];   // Start (bottom-left)
  const cornerBR = boardSpaces[12];  // Jail visit (bottom-right)
  const cornerTR = boardSpaces[24];  // Free Parking (top-right)
  const cornerTL = boardSpaces[36];  // Go to Jail (top-left)

  // Normal bottom spaces 1-11
  const bottomMid = boardSpaces.slice(1, 12);

  // Right column: spaces 13-23 (space 24 is the TR corner).
  // In the game they're numbered 13(bottom)→23(top); in DOM they render top→bottom so we reverse.
  const rightMid  = boardSpaces.slice(13, 24).reverse(); // [23,22,...,13] top→bottom

  // Top row: spaces 25-35 (space 36 is TL corner, space 24 is TR corner).
  // Game order is 25(right)→35(left); displayed L→R means we reverse again.
  const topMid    = boardSpaces.slice(25, 36).reverse(); // [35,34,...,25] left→right

  // Left column: spaces 37-47 (space 36=TL corner counted in top row, space 0=BL in bottom row).
  // Game order is 37(bottom)→47(top); in DOM top→bottom means we reverse.
  const leftMid   = boardSpaces.slice(37, 48).reverse(); // [47,46,...,37] top→bottom

  return (
    /* Board surface — exact BOARD_SIDE × BOARD_SIDE square */
    <div style={{
      width:  BOARD_SIDE,
      height: BOARD_SIDE,
      flexShrink: 0,
      display: 'flex',
      flexDirection: 'column',
      borderRadius: 16,
      border: '3px solid rgba(34,197,94,0.3)',
      boxShadow: '0 0 80px rgba(0,255,136,0.08), 0 0 200px rgba(0,0,0,0.7)',
      background: 'linear-gradient(135deg,#060e06 0%,#091409 50%,#060e06 100%)',
      overflow: 'hidden',
    }}>

      {/* ═══ TOP ROW — height CORNER_SIZE ═══ */}
      <div style={{ display: 'flex', height: CORNER_SIZE, flexShrink: 0 }}>
        {renderSpace(cornerTL, 'top')}
        <div style={{ display: 'flex', flex: 1 }}>
          {topMid.map(s => renderSpace(s, 'top'))}
        </div>
        {renderSpace(cornerTR, 'top')}
      </div>

      {/* ═══ MIDDLE — flex:1 ═══ */}
      <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>

        {/* Left column — width CORNER_SIZE, each space CORNER_SIZE×NORMAL_EDGE */}
        <div style={{ display: 'flex', flexDirection: 'column', width: CORNER_SIZE, flexShrink: 0 }}>
          {leftMid.map(s => renderSpace(s, 'left'))}
        </div>

        {/* Centre */}
        <BoardCenter />

        {/* Right column — width CORNER_SIZE, each space CORNER_SIZE×NORMAL_EDGE */}
        <div style={{ display: 'flex', flexDirection: 'column', width: CORNER_SIZE, flexShrink: 0 }}>
          {rightMid.map(s => renderSpace(s, 'right'))}
        </div>
      </div>

      {/* ═══ BOTTOM ROW — height CORNER_SIZE ═══ */}
      <div style={{ display: 'flex', height: CORNER_SIZE, flexShrink: 0 }}>
        {renderSpace(cornerBL, 'bottom')}
        <div style={{ display: 'flex', flex: 1 }}>
          {bottomMid.map(s => renderSpace(s, 'bottom'))}
        </div>
        {renderSpace(cornerBR, 'bottom')}
      </div>
    </div>
  );
}

// ─── Card back face ───────────────────────────────────────────────────────────
interface PileConfig {
  id: string; label: string; color: string; darkBg: string;
  symbol: string; nivel: string; count: number;
}

const PILES: PileConfig[] = [
  { id: 'basic',        label: 'Básico',     color: '#00ff88', darkBg: '#030d06', symbol: 'α',  nivel: 'NIVEL I',   count: 32 },
  { id: 'intermediate', label: 'Intermedio', color: '#fbbf24', darkBg: '#0a0800', symbol: '∫',  nivel: 'NIVEL II',  count: 28 },
  { id: 'advanced',     label: 'Avanzado',   color: '#ef4444', darkBg: '#0d0303', symbol: '∇²', nivel: 'NIVEL III', count: 24 },
  { id: 'riddle',       label: 'Acertijo',   color: '#a78bfa', darkBg: '#080510', symbol: '?',  nivel: 'NIVEL IV',  count: 20 },
  { id: 'vector',       label: 'Vector',     color: '#67e8f9', darkBg: '#020b0c', symbol: '→',  nivel: 'NIVEL V',   count: 16 },
];

const CW      = 115;  // card width
const CH      = 155;  // card height
const N_CARDS = 9;    // visible cards in stack
const STEP_X  = 7;    // horizontal offset per card (front=right, back=left)
const STEP_Y  = 5;    // vertical offset per card   (front=top,  back=bottom)
const FACE_W  = 4;    // right-face strip width

function CardBack({ cfg }: { cfg: PileConfig }) {
  const { color, darkBg, symbol, nivel, label } = cfg;
  return (
    <div style={{
      width: CW, height: CH, borderRadius: 10,
      border: `2px solid ${color}`,
      background: darkBg,
      position: 'relative', overflow: 'hidden',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'space-between',
      padding: '9px 6px 8px',
      boxSizing: 'border-box',
      boxShadow: `0 0 18px ${color}30`,
    }}>
      {/* Diagonal stripe texture */}
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        backgroundImage: `repeating-linear-gradient(
          45deg, ${color}18 0px, ${color}18 1px,
          transparent 1px, transparent 10px)`,
      }}/>
      {/* Inner frame */}
      <div style={{
        position: 'absolute', inset: 6,
        border: `1px solid ${color}35`,
        borderRadius: 4, pointerEvents: 'none',
      }}/>
      {/* Category name */}
      <span style={{
        position: 'relative', zIndex: 1,
        fontSize: 7, fontFamily: 'monospace', color, fontWeight: 700,
        letterSpacing: '0.24em', textTransform: 'uppercase',
        textShadow: '0 1px 4px rgba(0,0,0,0.95)',
      }}>{label}</span>
      {/* Symbol in circle */}
      <div style={{
        position: 'relative', zIndex: 1,
        width: 44, height: 44, borderRadius: '50%',
        border: `1.5px solid ${color}60`,
        background: `${color}18`,
        boxShadow: `0 0 16px ${color}55`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 20, color, fontWeight: 800, fontFamily: 'Georgia, serif',
      }}>{symbol}</div>
      {/* Level */}
      <span style={{
        position: 'relative', zIndex: 1,
        fontSize: 6.5, fontFamily: 'monospace', color: `${color}65`,
        fontWeight: 600, letterSpacing: '0.2em',
      }}>{nivel}</span>
    </div>
  );
}

function CardStack({ cfg, isActive }: { cfg: PileConfig; isActive: boolean }) {
  const [shuffling, setShuffling] = useState(false);

  // isometric 2D layout — cards offset toward lower-left; front card at top-right
  // card i: left = i*STEP_X, top = (N_CARDS-1-i)*STEP_Y  (i=0 is back, i=N-1 is front)
  const totalW = (N_CARDS - 1) * STEP_X + CW + FACE_W;
  const totalH = (N_CARDS - 1) * STEP_Y + CH;

  return (
    <div
      onClick={() => !shuffling && setShuffling(true)}
      style={{ position: 'relative', width: totalW, height: totalH, cursor: 'pointer', flexShrink: 0 }}
    >
      {/* Active halo */}
      <AnimatePresence>
        {isActive && (
          <motion.div
            key="halo"
            style={{
              position: 'absolute', inset: -8, borderRadius: 14, zIndex: 0,
              background: `${cfg.color}14`,
              border: `1.5px solid ${cfg.color}55`,
              boxShadow: `0 0 28px ${cfg.color}45`,
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: [1, 0.45, 1] }}
            transition={{ duration: 1.2, repeat: Infinity }}
          />
        )}
      </AnimatePresence>

      {/* Isometric card stack */}
      <div style={{ position: 'absolute', top: 0, left: 0, width: totalW, height: totalH }}>
        {/* Render back-to-front so front card paints last */}
        {Array.from({ length: N_CARDS }, (_, i) => {
          const cardLeft = i * STEP_X;
          const cardTop  = (N_CARDS - 1 - i) * STEP_Y;
          const isFront  = i === N_CARDS - 1;
          const opacity  = 0.3 + i * 0.08;

          if (isFront) {
            return (
              <motion.div
                key="front"
                style={{ position: 'absolute', left: cardLeft, top: cardTop, zIndex: N_CARDS }}
                animate={shuffling ? {
                  rotateZ: [0, -6, 5, -2, 0],
                  x:       [0,  12, -8,  3, 0],
                  y:       [0, -16,  7, -3, 0],
                } : { rotateZ: 0, x: 0, y: 0 }}
                transition={{ duration: 0.55, ease: 'easeInOut' }}
                onAnimationComplete={() => setShuffling(false)}
              >
                <CardBack cfg={cfg} />
              </motion.div>
            );
          }

          return (
            <div key={i} style={{
              position: 'absolute', left: cardLeft, top: cardTop, zIndex: i,
              width: CW, height: CH,
              borderRadius: 10,
              border: `1.5px solid ${cfg.color}60`,
              background: cfg.darkBg,
              opacity,
            }}/>
          );
        })}

        {/* Right-face strip — card-thickness illusion */}
        <div style={{
          position: 'absolute',
          left: (N_CARDS - 1) * STEP_X + CW,
          top: STEP_Y,
          width: FACE_W,
          height: (N_CARDS - 1) * STEP_Y,
          background: `linear-gradient(to bottom, ${cfg.color}40 0%, ${cfg.color}10 100%)`,
          borderRadius: '0 2px 2px 0',
        }}/>
      </div>

    </div>
  );
}

function BoardCenter() {
  const { turnPhase, currentCardType } = useGameStore();

  return (
    <div style={{
      flex: 1, position: 'relative', overflow: 'hidden',
      boxShadow: 'inset 0 0 80px rgba(0,0,0,0.75), inset 0 4px 24px rgba(255,215,0,0.10), inset 0 0 0 1px rgba(255,215,0,0.14)',
    }}>
      {/* Hero image */}
      <img
        src="/centro_mesa.jpg" alt="Monopolio Matemático"
        style={{
          position: 'absolute', inset: 0, width: '100%', height: '100%',
          objectFit: 'cover',
          filter: 'brightness(1.05) saturate(1.3) contrast(1.02)',
        }}
      />
      {/* Radial vignette */}
      <div style={{
        position: 'absolute', inset: 0,
        background: 'radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,0.6) 100%)',
      }}/>
      {/* Golden top-light border */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 2, zIndex: 4,
        background: 'linear-gradient(to right, transparent 0%, #ffd700 30%, #fffacd 55%, #ffd700 70%, transparent 100%)',
        boxShadow: '0 0 14px #ffd70070',
      }}/>
      {/* Green perimeter glow — inset only, does not affect adjacent rows */}
      <div style={{
        position: 'absolute', inset: 0, zIndex: 3, pointerEvents: 'none',
        boxShadow: 'inset 0 0 50px rgba(34,197,94,0.10), inset 0 0 0 1.5px rgba(34,197,94,0.22)',
      }}/>

      {/* Title */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0,
        display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 20,
        pointerEvents: 'none',
        background: 'linear-gradient(to bottom, rgba(2,8,2,0.85) 0%, transparent 100%)',
        paddingBottom: 24,
      }}>
        <span style={{
          fontSize: 16, fontWeight: 800, fontFamily: 'Georgia,serif',
          letterSpacing: '0.22em', textTransform: 'uppercase',
          background: 'linear-gradient(135deg,#00ff88,#00ffff,#ffd700)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
          filter: 'drop-shadow(0 0 8px rgba(0,255,136,0.5))',
        }}>MONOPOLIO MATEMÁTICO</span>
        <span style={{
          fontSize: 9, color: 'rgba(255,215,0,0.65)',
          letterSpacing: '0.3em', marginTop: 3, fontWeight: 700,
        }}>BANCO DE EINSTEIN</span>
      </div>

      {/* Corner equations (decorative) */}
      {[
        { t: 'E=mc²',      s: { top: 52,  left: 18 } },
        { t: 'e^(iπ)=−1',  s: { top: 52,  right: 18 } },
        { t: 'a²+b²=c²',  s: { bottom: 28, left: 18 } },
        { t: '∇²ψ=Eψ',    s: { bottom: 28, right: 18 } },
      ].map(({ t, s }) => (
        <span key={t} style={{
          position: 'absolute', fontSize: 10, fontFamily: 'monospace',
          color: 'rgba(0,255,136,0.15)', pointerEvents: 'none', ...s,
        }}>{t}</span>
      ))}

      {/* ── Card stacks ── absolute positioned in corners of center area ── */}

      {/* Top-left: Avanzado */}
      <div style={{ position: 'absolute', top: 100, left: 70, zIndex: 10 }}>
        <CardStack cfg={PILES[2]} isActive={turnPhase === 'card-draw' && currentCardType === 'advanced'}/>
      </div>

      {/* Top-right: Acertijo */}
      <div style={{ position: 'absolute', top: 100, right: 70, zIndex: 10 }}>
        <CardStack cfg={PILES[3]} isActive={turnPhase === 'card-draw' && currentCardType === 'riddle'}/>
      </div>

      {/* Bottom-left: Básico */}
      <div style={{ position: 'absolute', bottom: 60, left: 70, zIndex: 10 }}>
        <CardStack cfg={PILES[0]} isActive={turnPhase === 'card-draw' && currentCardType === 'basic'}/>
      </div>

      {/* Bottom-center: Vector */}
      <div style={{ position: 'absolute', bottom: 60, left: '50%', transform: 'translateX(-50%)', zIndex: 10 }}>
        <CardStack cfg={PILES[4]} isActive={turnPhase === 'vector-card'}/>
      </div>

      {/* Bottom-right: Intermedio */}
      <div style={{ position: 'absolute', bottom: 60, right: 70, zIndex: 10 }}>
        <CardStack cfg={PILES[1]} isActive={turnPhase === 'card-draw' && currentCardType === 'intermediate'}/>
      </div>
    </div>
  );
}

// ─── Space centre position helper (exported for camera) ──────────────────────
// Returns the centre of a space in board-pixel coordinates (origin = board top-left).
export function getSpaceCenter(spaceId: number): { x: number; y: number } {
  const B = BOARD_SIDE;
  const C = CORNER_SIZE;
  const E = NORMAL_EDGE;

  // Bottom row: spaces 0-12
  if (spaceId === 0)  return { x: C/2,   y: B - C/2 };
  if (spaceId === 12) return { x: B-C/2, y: B - C/2 };
  if (spaceId >= 1 && spaceId <= 11)
    return { x: C + (spaceId-1)*E + E/2, y: B - C/2 };

  // Right col: spaces 13-24
  if (spaceId === 24) return { x: B-C/2, y: C/2 };
  if (spaceId >= 13 && spaceId <= 23) {
    // DOM top→bottom: space 23 at i=0, space 13 at i=10
    const i = 23 - spaceId;
    return { x: B - C/2, y: C + i*E + E/2 };
  }

  // Top row: spaces 25-36
  if (spaceId === 36) return { x: C/2,   y: C/2 };
  if (spaceId >= 25 && spaceId <= 35) {
    // DOM left→right: space 35 at i=0, space 25 at i=10
    const i = 35 - spaceId;
    return { x: C + i*E + E/2, y: C/2 };
  }

  // Left col: spaces 37-47
  if (spaceId >= 37 && spaceId <= 47) {
    // DOM top→bottom: space 47 at i=0, space 37 at i=10
    const i = 47 - spaceId;
    return { x: C/2, y: C + i*E + E/2 };
  }

  return { x: B/2, y: B/2 };
}
