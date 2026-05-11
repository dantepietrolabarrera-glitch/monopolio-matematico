import { motion } from 'framer-motion';
import type { LucideProps } from 'lucide-react';
import {
  School, BookOpen, Cpu, Landmark, Mountain, Globe, Trophy,
  GraduationCap, BarChart3, TrendingUp, FlaskConical, Leaf, Utensils, Briefcase,
  Atom, BookMarked, Library, Telescope, Microscope, Settings2, Star, Lightbulb,
  Zap, Triangle, Calculator, Pi, Waves, BarChart2, Magnet, Infinity as InfinityIcon,
  RefreshCw, Sun, HelpCircle, Coins, Droplets, Crown, Layers, ArrowUpRight,
} from 'lucide-react';
import type { BoardSpace as BoardSpaceType, OwnedProperty, Player } from '../../types';

// ─── Dimensions (2×) ─────────────────────────────────────────────────────────
export const NORMAL_EDGE  = 120;
export const NORMAL_DEPTH = 168;
export const CORNER_SIZE  = 220;
export const BOARD_SIDE   = CORNER_SIZE + 11 * NORMAL_EDGE + CORNER_SIZE; // 1760

// ─── Color maps ──────────────────────────────────────────────────────────────
const COLOR_HEX: Record<string, string> = {
  yellow: '#f59e0b', orange: '#f97316', red: '#ef4444',
  blue:   '#3b82f6', green:  '#22c55e', purple: '#a855f7',
};
const CARD_ACCENT: Record<string, string> = {
  basic: '#22c55e', intermediate: '#f97316', advanced: '#ef4444',
  riddle: '#a855f7', vector: '#00ffff',
};

// ─── Property → icon ─────────────────────────────────────────────────────────
type LucideIcon = React.ComponentType<LucideProps>;

const PROP_ICON: Record<number, LucideIcon> = {
  // Bottom — yellow — Peruvian unis & landmarks
  1:  School,          // UNMSM
  3:  BookOpen,        // PUCP
  5:  Cpu,             // UNI (engineering)
  6:  Landmark,        // Plaza Mayor de Lima
  8:  Mountain,        // Machu Picchu
  10: Globe,           // Plaza de Armas Arequipa
  11: Trophy,          // Coliseo Nacional
  // Right — orange — business schools
  13: GraduationCap,   // Universidad de Lima
  15: BarChart3,       // CENTRUM PUCP
  16: TrendingUp,      // ESAN
  18: FlaskConical,    // UNFV
  20: Leaf,            // UNALM
  21: Utensils,        // USIL (gastronomy)
  23: Briefcase,       // Universidad del Pacífico
  // Top — red — US elite
  25: Atom,            // MIT
  27: BookMarked,      // Oxford
  28: Library,         // Harvard
  29: Telescope,       // Caltech
  // Top — blue — European elite
  30: Microscope,      // Cambridge
  32: Settings2,       // ETH Zürich
  33: Star,            // Princeton
  34: Lightbulb,       // Stanford
  // Left — green — scientific laws
  37: Zap,             // Ley de Relatividad
  39: Triangle,        // Teorema de Pitágoras
  40: Calculator,      // Cálculo de Newton
  // Left — purple — math conjectures
  41: Pi,              // Identidad de Euler
  43: Waves,           // Transformada de Fourier
  44: BarChart2,       // Teorema de Gauss
  45: Magnet,          // Ecuaciones de Maxwell
  47: InfinityIcon,    // Conjetura de Riemann
};

// ─── Corner designs ───────────────────────────────────────────────────────────
function CornerBars({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 70 56" width={64} height={50} style={{ flexShrink: 0 }}>
      {[0,1,2,3,4].map(i => (
        <line key={i} x1={8+i*14} y1="4" x2={8+i*14} y2="48"
          stroke={color} strokeWidth="3.5" strokeLinecap="round" opacity="0.85"/>
      ))}
      <line x1="4" y1="4"  x2="66" y2="4"  stroke={color} strokeWidth="3.5" opacity="0.85"/>
      <line x1="4" y1="48" x2="66" y2="48" stroke={color} strokeWidth="3.5" opacity="0.85"/>
    </svg>
  );
}

function CornerArt({ spaceId }: { spaceId: number }) {
  if (spaceId === 0) {
    return (
      <div style={{
        width: '100%', height: '100%', boxSizing: 'border-box',
        background: 'radial-gradient(ellipse at 40% 55%, rgba(0,70,25,0.65) 0%, #010b04 100%)',
        border: '2.5px solid #00ff88',
        borderRadius: 8, padding: 14,
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10,
        boxShadow: 'inset 0 0 50px rgba(0,255,136,0.07)',
      }}>
        <div style={{ color: '#00ff88', filter: 'drop-shadow(0 0 14px #00ff88aa)' }}>
          <RefreshCw size={52} strokeWidth={2.2}/>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            fontSize: 15, fontWeight: 900, fontFamily: 'Georgia,serif', color: '#00ff88',
            letterSpacing: '0.2em', textShadow: '0 0 14px #00ff8870',
          }}>INICIO</div>
          <div style={{
            fontSize: 10, color: '#00ff8860', fontFamily: 'monospace', fontWeight: 700, marginTop: 5,
            textShadow: '0 1px 4px rgba(0,0,0,0.9)',
          }}>Cobras S/. 200</div>
        </div>
      </div>
    );
  }

  if (spaceId === 12) {
    return (
      <div style={{
        width: '100%', height: '100%', boxSizing: 'border-box',
        background: 'radial-gradient(ellipse at center, #151c2a 0%, #07090f 100%)',
        border: '2px solid #374151',
        borderRadius: 8,
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10,
      }}>
        <CornerBars color="#4b5563"/>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            fontSize: 11, fontWeight: 700, color: '#6b7280',
            fontFamily: 'Georgia,serif', letterSpacing: '0.12em',
            textShadow: '0 1px 4px rgba(0,0,0,0.9)',
          }}>VISITA LA CÁRCEL</div>
          <div style={{ fontSize: 9, color: '#374151', fontWeight: 600, marginTop: 3 }}>
            Solo de paso
          </div>
        </div>
      </div>
    );
  }

  if (spaceId === 24) {
    return (
      <div style={{
        width: '100%', height: '100%', boxSizing: 'border-box',
        background: 'radial-gradient(ellipse at 40% 45%, rgba(55,35,0,0.7) 0%, #060500 100%)',
        border: '2.5px solid #fbbf24',
        borderRadius: 8, padding: 14,
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10,
        boxShadow: 'inset 0 0 50px rgba(251,191,36,0.06)',
      }}>
        <div style={{ color: '#fbbf24', filter: 'drop-shadow(0 0 16px #fbbf24cc)' }}>
          <Sun size={52} strokeWidth={1.8}/>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            fontSize: 12, fontWeight: 900, fontFamily: 'Georgia,serif', color: '#fbbf24',
            letterSpacing: '0.15em', textShadow: '0 0 12px #fbbf2470',
          }}>PARADA LIBRE</div>
          <div style={{ fontSize: 9, color: '#fbbf2450', fontWeight: 600, marginTop: 4 }}>
            Zona segura
          </div>
        </div>
      </div>
    );
  }

  if (spaceId === 36) {
    return (
      <div style={{
        width: '100%', height: '100%', boxSizing: 'border-box',
        background: 'radial-gradient(ellipse at center, #1c0505 0%, #060101 100%)',
        border: '2.5px solid #ef4444',
        borderRadius: 8, padding: 14,
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10,
        boxShadow: 'inset 0 0 50px rgba(239,68,68,0.08)',
      }}>
        <CornerBars color="#ef4444"/>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            fontSize: 12, fontWeight: 900, fontFamily: 'Georgia,serif', color: '#ef4444',
            letterSpacing: '0.14em', textShadow: '0 0 12px #ef444470',
          }}>A LA CÁRCEL</div>
          <div style={{ fontSize: 9, color: '#ef444455', fontWeight: 600, marginTop: 4 }}>
            Retrocede 100 años
          </div>
        </div>
      </div>
    );
  }

  return null;
}

// ─── Art sections for normal spaces ──────────────────────────────────────────

function PropertyArt({ space, accent }: { space: BoardSpaceType; accent: string }) {
  const Icon = PROP_ICON[space.id];
  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden' }}>
      {space.image && (
        <img src={space.image} alt="" style={{
          position: 'absolute', inset: 0, width: '100%', height: '100%',
          objectFit: 'cover',
          filter: 'blur(2px) brightness(0.46) saturate(0.8)',
          transform: 'scale(1.06)',
          display: 'block',
        }}/>
      )}
      {/* Color glow */}
      <div style={{
        position: 'absolute', inset: 0,
        background: `radial-gradient(ellipse at center, ${accent}20 0%, transparent 65%)`,
      }}/>
      {/* Top color strip */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 5,
        background: accent,
        boxShadow: `0 0 8px ${accent}80`,
      }}/>
      {/* Name top-center */}
      <div style={{ position: 'absolute', top: 7, left: 4, right: 4, textAlign: 'center' }}>
        <span style={{
          fontSize: 10.5, fontWeight: 700, fontFamily: 'Georgia,serif',
          color: '#e5e7eb', lineHeight: 1.2,
          display: '-webkit-box',
          WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
          textShadow: TEXT_SHADOW,
        }}>
          {space.name.replace('\n', ' ')}
        </span>
      </div>
      {/* Icon centered */}
      {Icon && (
        <div style={{
          position: 'absolute', inset: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <div style={{ color: accent, opacity: 0.78, filter: `drop-shadow(0 0 12px ${accent}95)` }}>
            <Icon size={40} strokeWidth={1.3}/>
          </div>
        </div>
      )}
    </div>
  );
}

function CardArt({ cardType, accent }: { cardType: string; accent: string }) {
  const iconMap: Record<string, LucideIcon> = {
    basic:        BookOpen,
    intermediate: Layers,
    advanced:     Crown,
    riddle:       HelpCircle,
    vector:       ArrowUpRight,
  };
  const subtitleMap: Record<string, string> = {
    basic:        'Descubre tu carta',
    intermediate: 'Descubre tu carta',
    advanced:     'Carta Elite',
    riddle:       'Descubre tu carta',
    vector:       'Carta Vector',
  };
  const Icon = iconMap[cardType] ?? HelpCircle;
  const subtitle = subtitleMap[cardType] ?? 'Descubre tu carta';
  const isElite = cardType === 'advanced';

  return (
    <div style={{
      width: '100%', height: '100%',
      background: isElite
        ? 'radial-gradient(ellipse at center, rgba(70,8,8,0.85) 0%, #040101 100%)'
        : `radial-gradient(ellipse at center, ${accent}18 0%, #030508 100%)`,
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 7,
    }}>
      {/* Card face */}
      <div style={{
        width: 36, height: 48,
        borderRadius: 6,
        border: `1.5px solid ${accent}55`,
        background: `${accent}0d`,
        boxShadow: `0 0 16px ${accent}30, 2px 3px 0 ${accent}12, 4px 5px 0 ${accent}08`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <Icon size={20} strokeWidth={1.8} style={{ color: accent, opacity: 0.9 }}/>
      </div>
      <span style={{
        fontSize: 7.5, color: `${accent}70`, fontWeight: 600,
        textAlign: 'center', letterSpacing: '0.05em',
        textShadow: '0 1px 4px rgba(0,0,0,0.9)',
      }}>{subtitle}</span>
    </div>
  );
}

function ServiceArt({ accent, isWater }: { accent: string; isWater: boolean }) {
  const Icon = isWater ? Droplets : Zap;
  return (
    <div style={{
      width: '100%', height: '100%',
      background: `radial-gradient(ellipse at center, ${accent}15 0%, #03070a 100%)`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <div style={{ color: accent, opacity: 0.82, filter: `drop-shadow(0 0 12px ${accent}aa)` }}>
        <Icon size={36} strokeWidth={1.4}/>
      </div>
    </div>
  );
}

function TaxArt() {
  return (
    <div style={{
      width: '100%', height: '100%',
      background: 'radial-gradient(ellipse at center, rgba(90,8,8,0.4) 0%, #040101 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <div style={{ color: '#f87171', opacity: 0.75, filter: 'drop-shadow(0 0 10px #f8717190)' }}>
        <Coins size={36} strokeWidth={1.4}/>
      </div>
    </div>
  );
}

// ─── Props ────────────────────────────────────────────────────────────────────
interface Props {
  space: BoardSpaceType;
  players: Player[];
  ownership?: OwnedProperty;
  ownerPlayer?: Player;
  isCurrentPlayerHere: boolean;
  onClick: () => void;
  side: 'bottom' | 'right' | 'top' | 'left';
}

const CONTENT_ROT: Record<string, number> = { bottom: 0, right: -90, top: 180, left: 90 };

const TEXT_SHADOW = '0 1px 6px rgba(0,0,0,0.95), 0 2px 10px rgba(0,0,0,0.85)';

export function BoardSpaceComponent({
  space, players, ownership, ownerPlayer, isCurrentPlayerHere, onClick, side,
}: Props) {
  const isCorner   = !!space.isCorner;
  const isProperty = !isCorner && space.type === 'property';
  const isH        = side === 'bottom' || side === 'top';
  const rot        = CONTENT_ROT[side];

  // ── Accent color ──────────────────────────────────────────────────────────
  let accent = space.color    ? COLOR_HEX[space.color]
             : space.cardType ? CARD_ACCENT[space.cardType]
             : '#22c55e';
  if (space.type === 'service') {
    accent = space.name.toLowerCase().includes('agua') ? '#67e8f9' : '#fbbf24';
  }
  if (space.type === 'tax') accent = '#f87171';
  // Corner-specific overrides
  if (space.id === 0)  accent = '#00ff88';
  if (space.id === 12) accent = '#6b7280';
  if (space.id === 24) accent = '#fbbf24';
  if (space.id === 36) accent = '#ef4444';

  const playersHere = players.filter(p => p.position === space.id && !p.isBankrupt);

  // ── DOM dimensions ────────────────────────────────────────────────────────
  const domW = isCorner ? CORNER_SIZE : (isH ? NORMAL_EDGE : CORNER_SIZE);
  const domH = isCorner ? CORNER_SIZE : (isH ? CORNER_SIZE : NORMAL_EDGE);

  // ── Natural portrait (content box before rotation) ───────────────────────
  const natW = isCorner ? CORNER_SIZE : NORMAL_EDGE;
  const natH = CORNER_SIZE;
  const artH = natH;

  const showPrice = !isCorner && (space.type === 'tax' || space.type === 'service');

  return (
    <motion.div
      onClick={onClick}
      whileHover={{ scale: 1.035 }}
      whileTap={{ scale: 0.96 }}
      style={{
        width: domW, height: domH,
        position: 'relative', flexShrink: 0,
        cursor: 'pointer',
        zIndex: isCurrentPlayerHere ? 5 : 1,
      }}
    >
      {/* ── Rotated inner portrait ── */}
      <div style={{
        position: 'absolute',
        width: natW, height: natH,
        top: '50%', left: '50%',
        transform: `translate(-50%,-50%) rotate(${rot}deg)`,
        overflow: 'hidden',
        borderRadius: isCorner ? 0 : 4,
        border: isCorner
          ? 'none'
          : `1px solid ${accent}30`,
        background: isCorner ? 'transparent' : '#060c06',
        outline: isCurrentPlayerHere && !isCorner ? `2px solid #00ffff90` : undefined,
        outlineOffset: '-2px',
      }}>

        {/* ── CORNER ── */}
        {isCorner && <CornerArt spaceId={space.id}/>}

        {/* ── NORMAL SPACE ── */}
        {!isCorner && (
          <>
            {/* Outer colour strip + name — only for non-property spaces */}
            {!isProperty && (
              <>
                <div style={{
                  height: 6, flexShrink: 0,
                  background: accent,
                  boxShadow: `0 0 8px ${accent}70`,
                }}/>
                <div style={{
                  height: 30, flexShrink: 0,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  padding: '2px 5px 0',
                }}>
                  <span style={{
                    fontSize: 10.5, fontWeight: 700, fontFamily: 'Georgia,serif',
                    color: '#e5e7eb', textAlign: 'center', lineHeight: 1.2,
                    overflow: 'hidden',
                    display: '-webkit-box',
                    WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
                    textShadow: TEXT_SHADOW,
                  }}>
                    {space.name.replace('\n', ' ')}
                  </span>
                </div>
              </>
            )}

            {/* Art area */}
            <div style={{
              margin: isProperty ? 0 : '0 3px 2px',
              height: isProperty ? artH : artH - 36 - (showPrice ? 18 : 0),
              borderRadius: isProperty ? 0 : 3,
              overflow: 'hidden', flexShrink: 0,
              position: 'relative',
            }}>
              {space.type === 'property' && <PropertyArt space={space} accent={accent}/>}
              {space.type === 'card'     && <CardArt cardType={space.cardType ?? 'basic'} accent={accent}/>}
              {space.type === 'service'  && <ServiceArt accent={accent} isWater={space.name.toLowerCase().includes('agua')}/>}
              {space.type === 'tax'      && <TaxArt/>}
              {/* Generic fallback */}
              {!['property','card','service','tax'].includes(space.type) && (
                <div style={{ width: '100%', height: '100%', background: `${accent}08` }}/>
              )}

              {/* Owner dot */}
              {ownerPlayer && (
                <div style={{
                  position: 'absolute', bottom: 3, right: 3,
                  width: 10, height: 10, borderRadius: '50%',
                  background: ownerPlayer.color,
                  border: '1.5px solid white',
                  boxShadow: `0 0 6px ${ownerPlayer.color}`,
                }}/>
              )}

              {/* Building indicators */}
              {ownership && !ownership.mortgaged && (ownership.houses > 0 || ownership.skyscraper > 0) && (
                <div style={{ position: 'absolute', bottom: 3, left: 3, display: 'flex', gap: 2 }}>
                  {ownership.skyscraper > 0
                    ? <div style={{ width: 9, height: 9, background: '#60a5fa', borderRadius: 1, boxShadow: '0 0 5px #60a5fa' }}/>
                    : Array.from({ length: ownership.houses }).map((_, i) =>
                        <div key={i} style={{ width: 7, height: 7, background: '#22c55e', borderRadius: 1 }}/>
                      )
                  }
                </div>
              )}

              {/* Mortgaged veil */}
              {ownership?.mortgaged && (
                <div style={{
                  position: 'absolute', inset: 0,
                  background: 'rgba(0,0,0,0.7)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <span style={{
                    fontSize: 8, color: '#f87171', fontWeight: 800,
                    transform: 'rotate(-20deg)', letterSpacing: '0.12em',
                    textShadow: TEXT_SHADOW,
                  }}>HIP.</span>
                </div>
              )}
            </div>

            {/* Price row — only for tax / service */}
            {showPrice && (
              <div style={{
                height: 18, flexShrink: 0,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {space.taxAmount
                  ? <span style={{ fontSize: 9, fontFamily: 'monospace', color: '#f87171', fontWeight: 800, textShadow: TEXT_SHADOW }}>
                      −S/. {space.taxAmount}
                    </span>
                  : <span style={{ fontSize: 9, fontFamily: 'monospace', color: accent, fontWeight: 800, textShadow: TEXT_SHADOW }}>
                      S/. {space.price}
                    </span>
                }
              </div>
            )}
          </>
        )}
      </div>

      {/* ── Player tokens (always unrotated, always on top) ── */}
      {playersHere.length > 0 && (
        <div style={{
          position: 'absolute', bottom: 4, left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex', gap: 3, zIndex: 30,
        }}>
          {playersHere.map(p => (
            <motion.div
              key={p.id}
              title={p.name}
              style={{
                width: 18, height: 18, borderRadius: '50%',
                background: p.color, border: '2px solid white',
                boxShadow: `0 0 8px ${p.color}`,
                fontSize: 8, fontWeight: 900, color: 'white',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
              animate={{ scale: [1, 1.25, 1] }}
              transition={{ duration: 1.3, repeat: Infinity }}
            >
              {p.name[0].toUpperCase()}
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
