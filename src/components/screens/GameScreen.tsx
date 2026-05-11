import { motion, AnimatePresence, useMotionValue, animate } from 'framer-motion';
import { useGameStore } from '../../store/gameStore';
import { BoardGame, getSpaceCenter } from '../board/BoardGame';
import { PlayerPanel } from '../players/PlayerPanel';
import { BankBot } from '../bank/BankBot';
import { CardModal } from '../cards/CardModal';
import { SpaceDetails } from '../board/SpaceDetails';
import { PurchaseModal } from './PurchaseModal';
import { GameOverScreen } from './GameOverScreen';
import { formatMoney } from '../../utils/mathHelpers';
import { useCameraController } from '../../utils/useCameraController';
import { boardSpaces } from '../../data/boardSpaces';
import {
  RotateCcw, Volume2, VolumeX, Crosshair, Hand, ZoomIn, RefreshCw,
  Building2, ChevronRight,
} from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { startAmbientMusic, stopAmbientMusic, setMuted as setAudioMuted, sfx } from '../../utils/audioManager';

// ─── 3D Dice ─────────────────────────────────────────────────────────────────
const DICE_SIZE = 52;
const HALF = DICE_SIZE / 2;

// rotateX, rotateY to bring each face front-facing
const FACE_ROT: Record<number, [number, number]> = {
  1: [0,   0],
  2: [0,  -90],
  3: [90,  0],
  4: [-90, 0],
  5: [0,   90],
  6: [0,   180],
};

// each face position on the cube
const FACE_TRANSFORM: Record<number, string> = {
  1: `translateZ(${HALF}px)`,
  6: `rotateY(180deg) translateZ(${HALF}px)`,
  2: `rotateY(-90deg) translateZ(${HALF}px)`,
  5: `rotateY(90deg) translateZ(${HALF}px)`,
  3: `rotateX(90deg) translateZ(${HALF}px)`,
  4: `rotateX(-90deg) translateZ(${HALF}px)`,
};

function Dice3D({ value }: { value: number | null }) {
  const accRx = useRef(0);
  const accRy = useRef(0);
  const prevValue = useRef<number | null>(null);
  const motionRx = useMotionValue(0);
  const motionRy = useMotionValue(0);

  useEffect(() => {
    if (value !== null && value !== prevValue.current) {
      prevValue.current = value;
      const [dx, dy] = FACE_ROT[value];
      // Add 3 full X-rotations + 4 Y-rotations + face offset — starts fast, decelerates
      const nextRx = accRx.current + dx + 1080;
      const nextRy = accRy.current + dy + 1440;
      accRx.current = nextRx;
      accRy.current = nextRy;
      animate(motionRx, nextRx, { duration: 1.0, ease: [0.12, 0, 0.08, 1] });
      animate(motionRy, nextRy, { duration: 1.0, ease: [0.12, 0, 0.08, 1] });
    }
  }, [value, motionRx, motionRy]);

  return (
    <div style={{ perspective: '160px', width: DICE_SIZE, height: DICE_SIZE, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <motion.div
        style={{
          width: DICE_SIZE, height: DICE_SIZE,
          position: 'relative',
          transformStyle: 'preserve-3d',
          rotateX: motionRx,
          rotateY: motionRy,
        }}
      >
        {[1, 2, 3, 4, 5, 6].map(face => (
          <div
            key={face}
            style={{
              position: 'absolute', inset: 0,
              transform: FACE_TRANSFORM[face],
              borderRadius: 10,
              background: 'linear-gradient(145deg, #1a2c1a 0%, #0a160a 100%)',
              border: '1.5px solid #ffd70060',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              backfaceVisibility: 'hidden',
              boxShadow: 'inset 0 0 8px rgba(255,215,0,0.08)',
            }}
          >
            <span style={{
              fontSize: 22, fontWeight: 900, color: '#ffd700',
              fontFamily: 'Georgia, serif',
              textShadow: '0 0 8px rgba(255,215,0,0.6)',
            }}>
              {face}
            </span>
          </div>
        ))}
      </motion.div>
    </div>
  );
}

// ─── Camera button ────────────────────────────────────────────────────────────
function CamBtn({ children, active, color, title, onClick }: {
  children: React.ReactNode;
  active: boolean; color: string; title: string;
  onClick?: () => void;
}) {
  return (
    <button
      title={title}
      onClick={onClick}
      style={{
        width: 40, height: 40, borderRadius: 11,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        cursor: 'pointer',
        background: active ? `${color}28` : 'rgba(4,10,4,0.82)',
        border: active ? `1.5px solid ${color}80` : '1.5px solid rgba(255,255,255,0.10)',
        color: active ? color : '#6b7280',
        backdropFilter: 'blur(10px)',
        boxShadow: active ? `0 0 14px ${color}40` : '0 3px 12px rgba(0,0,0,0.5)',
        transition: 'all 0.18s',
      }}
    >{children}</button>
  );
}

const BTN_BASE: React.CSSProperties = {
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  gap: 6, width: '100%', padding: '9px 0',
  borderRadius: 10, fontWeight: 700, fontSize: 11,
  cursor: 'pointer', border: 'none',
};

// ─── Einstein floating toast ──────────────────────────────────────────────────
function EinsteinToast({ message, visible }: { message: string; visible: boolean }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="einstein-toast"
          initial={{ opacity: 0, y: 24, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 320, damping: 28 }}
          style={{
            position: 'fixed', bottom: 80, left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 40,
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '10px 16px',
            borderRadius: 14,
            background: 'rgba(4,14,4,0.94)',
            border: '1px solid rgba(0,255,136,0.22)',
            boxShadow: '0 8px 32px rgba(0,0,0,0.6), 0 0 0 1px rgba(0,255,136,0.08)',
            backdropFilter: 'blur(12px)',
            maxWidth: 440, minWidth: 220,
            pointerEvents: 'none',
          }}
        >
          <span style={{ fontSize: 22, flexShrink: 0 }}>🧠</span>
          <div>
            <div style={{ fontSize: 8, color: '#00ff8870', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 2 }}>
              Banco Einstein
            </div>
            <div style={{ fontSize: 11, color: '#d1fae5', lineHeight: 1.4 }}>
              {message}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ─── Player properties mini-panel ────────────────────────────────────────────
function PropertiesPanel({ playerId, open }: { playerId: string; open: boolean }) {
  const { properties } = useGameStore();
  const owned = properties.filter(p => p.ownerId === playerId);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="prop-panel"
          initial={{ opacity: 0, y: -8, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -6, scale: 0.96 }}
          transition={{ duration: 0.15 }}
          style={{
            position: 'absolute', top: 54, right: 0,
            zIndex: 50, minWidth: 220, maxWidth: 280,
            background: 'rgba(4,12,4,0.97)',
            border: '1px solid rgba(34,197,94,0.2)',
            borderRadius: 12,
            boxShadow: '0 12px 40px rgba(0,0,0,0.7)',
            backdropFilter: 'blur(14px)',
            padding: '10px 0',
            maxHeight: 340, overflowY: 'auto',
          }}
          onClick={e => e.stopPropagation()}
        >
          <div style={{ padding: '0 12px 6px', fontSize: 8, fontWeight: 700, color: '#4b5563', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
            Mis propiedades
          </div>
          {owned.length === 0 ? (
            <div style={{ padding: '8px 12px', fontSize: 10, color: '#374151', textAlign: 'center' }}>
              Ninguna propiedad aún
            </div>
          ) : (
            owned.map(op => {
              const space = boardSpaces[op.spaceId];
              if (!space) return null;
              const colorMap: Record<string, string> = {
                yellow: '#f59e0b', orange: '#f97316', red: '#ef4444',
                blue: '#3b82f6', green: '#22c55e', purple: '#a855f7',
              };
              const accent = space.color ? colorMap[space.color] : '#22c55e';
              return (
                <div key={op.spaceId} style={{
                  padding: '6px 12px',
                  display: 'flex', alignItems: 'center', gap: 8,
                  borderBottom: '1px solid rgba(255,255,255,0.04)',
                }}>
                  <div style={{ width: 6, height: 6, borderRadius: '50%', background: accent, flexShrink: 0 }}/>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 10, fontWeight: 600, color: '#e5e7eb', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {space.name.replace('\n', ' ')}
                    </div>
                    <div style={{ fontSize: 8, color: '#6b7280', marginTop: 1 }}>
                      {op.mortgaged ? '⚠ Hipotecada' : op.skyscraper > 0 ? '🏢 Rascacielos' : op.houses > 0 ? `🏠 ${op.houses} casa(s)` : 'Sin edificar'}
                    </div>
                  </div>
                  {space.price && (
                    <span style={{ fontSize: 9, fontFamily: 'monospace', color: '#ffd700', flexShrink: 0 }}>
                      {formatMoney(space.price)}
                    </span>
                  )}
                </div>
              );
            })
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ─── Main screen ─────────────────────────────────────────────────────────────
export function GameScreen() {
  const {
    players, currentPlayerIndex, turnPhase, diceValue, message,
    winner, drawVectorCard, rollDice, endTurn,
    payJailFine, payRent, pendingRent,
    resetGame, turnNumber,
  } = useGameStore();

  const camera = useCameraController();
  const [muted, setMuted] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [showProps, setShowProps] = useState(false);

  // Einstein toast state
  const [toastMsg, setToastMsg] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const didInitFocus = useRef(false);
  const currentPlayer = players[currentPlayerIndex];

  // Trigger toast whenever `message` changes
  useEffect(() => {
    if (!message) return;
    setToastMsg(message);
    setToastVisible(true);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastVisible(false), 6000);
  }, [message]);

  // Audio
  useEffect(() => {
    startAmbientMusic();
    return () => stopAmbientMusic();
  }, []);

  // Initial overview
  useEffect(() => {
    if (didInitFocus.current || players.length === 0) return;
    didInitFocus.current = true;
    const positions = players.filter(p => !p.isBankrupt).map(p => getSpaceCenter(p.position));
    camera.focusOnMany(positions);
  }, [players, camera.focusOnMany]);

  // Follow current player
  useEffect(() => {
    if (camera.mode !== 'follow' || !currentPlayer) return;
    const { x, y } = getSpaceCenter(currentPlayer.position);
    camera.focusOn(x, y);
  }, [currentPlayer?.position, camera.mode, camera.rotationSteps, camera.focusOn]);

  const handleMuteToggle = () => {
    const next = !muted;
    setMuted(next);
    setAudioMuted(next);
  };

  const handleRollDice = () => { sfx.diceRoll(); rollDice(); };
  const handleDrawVector = () => { sfx.cardFlip(); drawVectorCard(); };

  const handleFocusFollow = () => {
    camera.setMode('follow');
    if (currentPlayer) {
      const { x, y } = getSpaceCenter(currentPlayer.position);
      camera.focusOn(x, y);
    }
  };

  const handleZoomToggle = () => {
    const next = !zoomed;
    setZoomed(next);
    if (next && currentPlayer) {
      const { x, y } = getSpaceCenter(currentPlayer.position);
      camera.focusOn(x, y, 0.9);
    } else {
      const positions = players.filter(p => !p.isBankrupt).map(p => getSpaceCenter(p.position));
      camera.focusOnMany(positions);
    }
  };

  if (winner) return <GameOverScreen />;
  if (!currentPlayer) return null;

  const canDrawVector = turnPhase === 'vector-card' && !currentPlayer.isBot;
  const canRoll       = turnPhase === 'rolling' && !currentPlayer.isBot;
  const canEndTurn    = turnPhase === 'end-turn' && !currentPlayer.isBot;
  const canPayJail    = currentPlayer.inJail && turnPhase === 'rolling' && !currentPlayer.isBot;
  const canPayRent    = turnPhase === 'pay-rent' && !currentPlayer.isBot;
  const isFollowing   = camera.mode === 'follow';

  return (
    <div
      style={{ position: 'fixed', inset: 0, background: '#060d06', overflow: 'hidden' }}
      onClick={() => { if (showProps) setShowProps(false); }}
    >

      {/* ═══ CAMERA VIEWPORT ═══ */}
      <div
        style={{
          position: 'absolute', inset: 0,
          cursor: camera.mode === 'free'
            ? (camera.dragging ? 'grabbing' : 'grab')
            : 'default',
          userSelect: camera.mode === 'free' ? 'none' : 'auto',
          touchAction: 'none',
        }}
        onWheel={camera.onWheel}
        onPointerDown={camera.onPointerDown}
        onPointerMove={camera.onPointerMove}
        onPointerUp={camera.onPointerUp}
      >
        <motion.div style={{
          x: camera.panX, y: camera.panY,
          scale: camera.zoom, rotate: camera.boardRotation,
          originX: 0, originY: 0,
        }}>
          <BoardGame />
        </motion.div>
      </div>

      {/* ═══ TOP BAR ═══ */}
      <div style={{
        position: 'fixed', top: 0, left: 0, right: 0, height: 50, zIndex: 30,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 16px',
        background: 'linear-gradient(to bottom, rgba(4,10,4,0.95) 0%, rgba(4,10,4,0.6) 100%)',
        borderBottom: '1px solid rgba(34,197,94,0.15)',
        backdropFilter: 'blur(8px)',
      }}>
        {/* Left: title */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{
            fontSize: 13, fontWeight: 800, fontFamily: 'Georgia,serif',
            letterSpacing: '0.15em',
            background: 'linear-gradient(135deg,#00ff88,#00ffff)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
          }}>
            MONOPOLIO MATEMÁTICO
          </span>
          <span style={{ fontSize: 10, color: '#4b5563', fontFamily: 'monospace' }}>
            T#{turnNumber}
          </span>
        </div>

        {/* Centre: current player chip + balance + properties toggle */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{
            padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 700,
            background: currentPlayer.color + '25',
            border: `1px solid ${currentPlayer.color}60`,
            color: currentPlayer.color,
          }}>
            {currentPlayer.emoji} {currentPlayer.name}
          </div>

          {/* Balance + property toggle button */}
          <div style={{ position: 'relative' }}>
            <button
              onClick={e => { e.stopPropagation(); setShowProps(v => !v); }}
              style={{
                display: 'flex', alignItems: 'center', gap: 5,
                background: showProps ? 'rgba(255,215,0,0.12)' : 'rgba(255,215,0,0.06)',
                border: `1px solid ${showProps ? '#ffd70050' : '#ffd70020'}`,
                borderRadius: 8, padding: '3px 9px',
                cursor: 'pointer',
              }}
            >
              <span style={{ fontSize: 12, fontFamily: 'monospace', fontWeight: 700, color: '#ffd700' }}>
                {formatMoney(currentPlayer.money)}
              </span>
              <Building2 size={11} color={showProps ? '#ffd700' : '#6b7280'}/>
            </button>
            <PropertiesPanel playerId={currentPlayer.id} open={showProps}/>
          </div>
        </div>

        {/* Right: controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <button
            onClick={handleMuteToggle}
            title={muted ? 'Activar música' : 'Silenciar'}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6b7280', padding: 6 }}
          >
            {muted ? <VolumeX size={16}/> : <Volume2 size={16}/>}
          </button>
          <button
            onClick={resetGame}
            title="Nuevo juego"
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6b7280', padding: 6 }}
          >
            <RotateCcw size={16}/>
          </button>
        </div>
      </div>

      {/* ═══ LEFT PANEL — Players ═══ */}
      <div style={{
        position: 'fixed', left: 12, top: 58, bottom: 72, zIndex: 20,
        width: 190,
        background: 'rgba(4,10,4,0.82)',
        border: '1px solid rgba(34,197,94,0.15)',
        borderRadius: 16,
        backdropFilter: 'blur(12px)',
        overflowY: 'auto',
        padding: '10px 8px',
        boxShadow: '0 8px 40px rgba(0,0,0,0.6)',
      }}>
        <div style={{ fontSize: 9, fontWeight: 700, color: '#4b5563', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 8, paddingLeft: 4 }}>
          Jugadores
        </div>
        <PlayerPanel />
      </div>

      {/* ═══ RIGHT PANEL — Dice + Actions + Log ═══ */}
      <div style={{
        position: 'fixed', right: 12, top: 58, bottom: 72, zIndex: 20,
        width: 210,
        background: 'rgba(4,10,4,0.82)',
        border: '1px solid rgba(34,197,94,0.15)',
        borderRadius: 16,
        backdropFilter: 'blur(12px)',
        overflowY: 'auto',
        display: 'flex', flexDirection: 'column', gap: 10,
        padding: '10px 10px',
        boxShadow: '0 8px 40px rgba(0,0,0,0.6)',
      }}>
        {/* 3D Dice display */}
        <div style={{
          borderRadius: 12, padding: '12px 10px',
          background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.06)',
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
        }}>
          <div style={{ fontSize: 9, color: '#4b5563', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
            Dado
          </div>
          <Dice3D value={diceValue}/>
          {diceValue && (
            <span style={{ fontSize: 11, fontWeight: 700, color: '#ffd700', fontFamily: 'monospace' }}>
              {diceValue}
            </span>
          )}
        </div>

        {/* Action buttons */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>

          {canDrawVector && (
            <motion.button
              onClick={handleDrawVector}
              style={{ ...BTN_BASE, background: 'linear-gradient(135deg,#0891b2,#06b6d4)', color: 'white', boxShadow: '0 0 16px rgba(6,182,212,0.35)' }}
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
              animate={{ y: [0, -2, 0] }} transition={{ duration: 1.4, repeat: Infinity }}
            >
              ↗ Tomar Carta Vector
            </motion.button>
          )}

          {canRoll && (
            <motion.button
              onClick={handleRollDice}
              style={{ ...BTN_BASE, background: 'linear-gradient(135deg,#ffd700,#f59e0b)', color: '#0a1628', boxShadow: '0 0 16px rgba(255,215,0,0.3)' }}
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
              animate={{ y: [0, -2, 0] }} transition={{ duration: 1.4, repeat: Infinity }}
            >
              Tirar Dado
            </motion.button>
          )}

          {canPayJail && (
            <motion.button
              onClick={payJailFine}
              style={{ ...BTN_BASE, background: '#92400e', color: '#fde68a' }}
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
            >
              Pagar Fianza S/.100
            </motion.button>
          )}

          {canPayRent && pendingRent && (
            <motion.div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              <div style={{ fontSize: 10, color: '#fb923c', textAlign: 'center' }}>
                Renta: {formatMoney(pendingRent.amount)}
              </div>
              <motion.button
                onClick={payRent}
                style={{ ...BTN_BASE, background: '#b45309', color: '#fef3c7' }}
                whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                animate={{ y: [0, -2, 0] }} transition={{ duration: 1.4, repeat: Infinity }}
              >
                Pagar Renta
              </motion.button>
            </motion.div>
          )}

          {canEndTurn && (
            <motion.button
              onClick={endTurn}
              style={{ ...BTN_BASE, background: 'linear-gradient(135deg,#22c55e,#16a34a)', color: 'white', boxShadow: '0 0 16px rgba(34,197,94,0.3)' }}
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
              animate={{ y: [0, -2, 0] }} transition={{ duration: 1.4, repeat: Infinity }}
            >
              Terminar Turno <ChevronRight size={14}/>
            </motion.button>
          )}

          {currentPlayer.isBot && turnPhase !== 'idle' && (
            <motion.div
              style={{ textAlign: 'center', fontSize: 11, color: '#9ca3af', padding: '4px 0' }}
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              {currentPlayer.name} pensando...
            </motion.div>
          )}
        </div>

        {/* Divider */}
        <div style={{ height: 1, background: 'rgba(34,197,94,0.12)', flexShrink: 0 }}/>

        {/* Collapsible game log */}
        <BankBot />
      </div>

      {/* ═══ CAMERA CONTROLS — bottom left ═══ */}
      <div style={{
        position: 'fixed', bottom: 20, left: 20, zIndex: 30,
        display: 'flex', gap: 7,
      }}>
        <CamBtn active={isFollowing} color="#22c55e" title="Seguir jugador activo" onClick={handleFocusFollow}>
          <Crosshair size={17}/>
        </CamBtn>
        <CamBtn active={!isFollowing} color="#60a5fa" title="Explorar libremente" onClick={() => camera.setMode('free')}>
          <Hand size={17}/>
        </CamBtn>
        <CamBtn active={zoomed} color="#fbbf24" title="Zoom acercado / alejado" onClick={handleZoomToggle}>
          <ZoomIn size={17}/>
        </CamBtn>
        <CamBtn active={false} color="#a78bfa" title="Rotar tablero 90° en sentido horario" onClick={camera.rotateBoard90}>
          <RefreshCw size={17}/>
        </CamBtn>
      </div>

      {/* ═══ EINSTEIN TOAST ═══ */}
      <EinsteinToast message={toastMsg} visible={toastVisible}/>

      {/* ═══ MODALS ═══ */}
      <CardModal />
      <SpaceDetails />
      <PurchaseModal />
    </div>
  );
}
