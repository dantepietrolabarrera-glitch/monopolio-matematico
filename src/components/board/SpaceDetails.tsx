import { motion, AnimatePresence } from 'framer-motion';
import { X, Home, Building2, Lock } from 'lucide-react';
import { useGameStore } from '../../store/gameStore';
import { formatMoney } from '../../utils/mathHelpers';

const COLOR_NAMES: Record<string, string> = {
  yellow: 'Amarillo', orange: 'Naranja', red: 'Rojo',
  blue: 'Azul', green: 'Verde', purple: 'Morado',
};
const COLOR_HEX: Record<string, string> = {
  yellow: '#f59e0b', orange: '#f97316', red: '#ef4444',
  blue: '#3b82f6',   green: '#22c55e', purple: '#a855f7',
};

export function SpaceDetails() {
  const {
    selectedSpace: space,
    showSpaceModal,
    properties,
    players,
    currentPlayerIndex,
    closeModals,
    buildHouse,
    buildSkyscraper,
    mortgageProperty,
  } = useGameStore();

  if (!space || !showSpaceModal) return null;

  const ownership    = properties.find(p => p.spaceId === space.id);
  const owner        = ownership ? players.find(p => p.id === ownership.ownerId) : null;
  const currentPlayer = players[currentPlayerIndex];
  const isOwner      = owner?.id === currentPlayer?.id;
  const accent       = space.color ? COLOR_HEX[space.color] : '#22c55e';
  const hasImage     = !!space.image;

  const RENT_ROWS = space.rent ? [
    { label: 'Sin casas',   val: space.rent[0] },
    { label: '1 casa',      val: space.rent[1] },
    { label: '2 casas',     val: space.rent[2] },
    { label: '3 casas',     val: space.rent[3] },
    { label: '4 casas',     val: space.rent[4] },
    { label: 'Rascacielos', val: space.rent[5] },
  ] : [];

  return (
    <AnimatePresence>
      <motion.div
        key="details-backdrop"
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(4px)', perspective: '1200px' }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={closeModals}
      >
        <motion.div
          key="details-panel"
          onClick={e => e.stopPropagation()}
          style={{
            width: '100%',
            maxWidth: 400,
            borderRadius: 20,
            overflow: 'hidden',
            border: `1.5px solid ${accent}50`,
            boxShadow: `0 0 60px ${accent}25, 0 30px 80px rgba(0,0,0,0.8)`,
            background: '#080f08',
            position: 'relative',
          }}
          initial={{ scale: 0.06, rotateY: 180, opacity: 0 }}
          animate={{ scale: 1,    rotateY: 0,   opacity: 1 }}
          exit={{   scale: 0.08, rotateY: -90,  opacity: 0 }}
          transition={{ type: 'tween', duration: 0.72, ease: [0.4, 0, 0.2, 1] }}
        >
          {/* ── HERO SECTION ── */}
          <div style={{ position: 'relative', height: hasImage ? 200 : 80, overflow: 'hidden' }}>

            {/* Blurred cinematic background */}
            {hasImage && (
              <img
                src={space.image}
                alt=""
                aria-hidden
                style={{
                  position: 'absolute', inset: 0,
                  width: '100%', height: '100%',
                  objectFit: 'cover',
                  filter: 'blur(18px) brightness(0.35) saturate(1.4)',
                  transform: 'scale(1.12)',
                }}
              />
            )}

            {/* Sharp image — right half */}
            {hasImage && (
              <img
                src={space.image}
                alt={space.name}
                style={{
                  position: 'absolute',
                  right: 0, top: 0, bottom: 0,
                  width: '55%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: 'center',
                  filter: 'brightness(0.9) saturate(1.25)',
                  maskImage: 'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.6) 30%, black 100%)',
                  WebkitMaskImage: 'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.6) 30%, black 100%)',
                }}
              />
            )}

            {/* Gradient overlay over whole hero */}
            <div style={{
              position: 'absolute', inset: 0,
              background: `linear-gradient(135deg, rgba(0,0,0,0.85) 0%, transparent 70%), linear-gradient(to top, #080f08 0%, transparent 60%)`,
            }}/>

            {/* Colour accent top stripe */}
            <div style={{
              position: 'absolute', top: 0, left: 0, right: 0,
              height: 4,
              background: accent,
              boxShadow: `0 0 16px ${accent}`,
            }}/>

            {/* Close button */}
            <button
              onClick={closeModals}
              style={{
                position: 'absolute', top: 12, right: 12,
                background: 'rgba(0,0,0,0.5)',
                border: `1px solid ${accent}40`,
                borderRadius: '50%',
                width: 30, height: 30,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer',
                color: '#d1d5db',
              }}
            >
              <X size={14}/>
            </button>

            {/* Title block (left-aligned) */}
            <div style={{
              position: 'absolute',
              bottom: 16, left: 20, right: hasImage ? '50%' : 48,
            }}>
              {space.color && (
                <div style={{
                  display: 'inline-block',
                  fontSize: 9, fontWeight: 700,
                  color: accent,
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  border: `1px solid ${accent}60`,
                  borderRadius: 4,
                  padding: '1px 6px',
                  marginBottom: 5,
                  background: `${accent}15`,
                }}>
                  {COLOR_NAMES[space.color]}
                </div>
              )}
              <h2 style={{
                margin: 0,
                fontSize: 17,
                fontWeight: 800,
                fontFamily: 'Georgia, serif',
                color: 'white',
                lineHeight: 1.2,
                textShadow: '0 2px 8px rgba(0,0,0,0.8)',
              }}>
                {space.name.replace('\n', ' ')}
              </h2>
              {space.price && (
                <div style={{
                  marginTop: 4,
                  fontSize: 13,
                  fontFamily: 'monospace',
                  fontWeight: 700,
                  color: '#ffd700',
                }}>
                  {formatMoney(space.price)}
                </div>
              )}
            </div>
          </div>

          {/* ── BODY ── */}
          <div style={{ padding: '16px 20px 20px', display: 'flex', flexDirection: 'column', gap: 14 }}>

            {/* Description */}
            {space.description && (
              <p style={{ margin: 0, fontSize: 12, color: '#9ca3af', lineHeight: 1.6 }}>
                {space.description}
              </p>
            )}

            {/* Rent table */}
            {space.type === 'property' && RENT_ROWS.length > 0 && (
              <div style={{
                borderRadius: 12,
                overflow: 'hidden',
                border: `1px solid ${accent}25`,
              }}>
                <div style={{
                  background: `${accent}15`,
                  padding: '8px 14px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  borderBottom: `1px solid ${accent}20`,
                }}>
                  <span style={{ fontSize: 11, color: '#9ca3af', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                    Tabla de alquileres
                  </span>
                  <span style={{ fontSize: 12, color: '#6b7280' }}>
                    Hip.: {formatMoney(space.mortgage || 0)}
                  </span>
                </div>
                {RENT_ROWS.map((row, i) => (
                  <div key={row.label} style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '6px 14px',
                    background: i % 2 === 0 ? 'rgba(255,255,255,0.02)' : 'transparent',
                    borderBottom: i < RENT_ROWS.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none',
                  }}>
                    <span style={{ fontSize: 12, color: i === 5 ? '#60a5fa' : '#9ca3af' }}>{row.label}</span>
                    <span style={{ fontSize: 12, fontFamily: 'monospace', fontWeight: 700, color: i === 5 ? '#60a5fa' : 'white' }}>
                      {formatMoney(row.val || 0)}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Service info */}
            {space.type === 'service' && (
              <div style={{
                borderRadius: 10, padding: '12px 14px',
                border: `1px solid ${accent}25`,
                background: `${accent}08`,
                display: 'flex', flexDirection: 'column', gap: 6,
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: 12, color: '#9ca3af' }}>Precio</span>
                  <span style={{ fontSize: 12, fontFamily: 'monospace', fontWeight: 700, color: '#ffd700' }}>
                    {formatMoney(space.price || 0)}
                  </span>
                </div>
                <div style={{ fontSize: 12, color: '#6b7280', lineHeight: 1.5 }}>
                  Renta = dados × {space.serviceMultiplier || 4}<br/>
                  <span style={{ color: '#9ca3af' }}>Si posees ambos servicios: dados × 10</span>
                </div>
              </div>
            )}

            {/* Tax info */}
            {space.type === 'tax' && (
              <div style={{
                borderRadius: 10, padding: '12px 14px',
                border: '1px solid #ef444430',
                background: '#ef444408',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              }}>
                <span style={{ fontSize: 12, color: '#9ca3af' }}>Pago obligatorio</span>
                <span style={{ fontSize: 16, fontFamily: 'monospace', fontWeight: 800, color: '#ef4444' }}>
                  {formatMoney(space.taxAmount || 150)}
                </span>
              </div>
            )}

            {/* Owner banner */}
            {owner && (
              <div style={{
                borderRadius: 10, padding: '10px 14px',
                border: `1px solid ${owner.color}40`,
                background: `${owner.color}10`,
                display: 'flex', alignItems: 'center', gap: 10,
              }}>
                <div style={{
                  width: 32, height: 32, borderRadius: '50%',
                  background: owner.color,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 800, fontSize: 14, color: 'white',
                  boxShadow: `0 0 10px ${owner.color}80`,
                }}>
                  {owner.name[0].toUpperCase()}
                </div>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: owner.color }}>
                    Propietario: {owner.name}
                  </div>
                  <div style={{ fontSize: 10, color: '#6b7280', marginTop: 1 }}>
                    {ownership?.mortgaged && '⚠ Hipotecada · '}
                    {(ownership?.houses || 0) > 0 && `${ownership!.houses} casa(s) · `}
                    {ownership?.skyscraper ? 'Rascacielos' : ''}
                  </div>
                </div>
              </div>
            )}

            {/* Owner actions */}
            {isOwner && ownership && space.type === 'property' && !ownership.mortgaged && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ fontSize: 10, color: '#6b7280', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                  Tus acciones
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  {ownership.houses < 4 && !ownership.skyscraper && (
                    <button
                      onClick={() => { buildHouse(space.id); closeModals(); }}
                      style={{
                        flex: 1, padding: '9px 0',
                        borderRadius: 10,
                        border: '1px solid #22c55e60',
                        background: '#14532d',
                        color: '#86efac',
                        fontSize: 11, fontWeight: 700, cursor: 'pointer',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5,
                      }}
                    >
                      <Home size={12}/> Casa <span style={{ opacity: 0.7 }}>(S/.250)</span>
                    </button>
                  )}
                  {ownership.houses === 4 && !ownership.skyscraper && (
                    <button
                      onClick={() => { buildSkyscraper(space.id); closeModals(); }}
                      style={{
                        flex: 1, padding: '9px 0',
                        borderRadius: 10,
                        border: '1px solid #3b82f660',
                        background: '#1e3a5f',
                        color: '#93c5fd',
                        fontSize: 11, fontWeight: 700, cursor: 'pointer',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5,
                      }}
                    >
                      <Building2 size={12}/> Rascacielos <span style={{ opacity: 0.7 }}>(S/.1200)</span>
                    </button>
                  )}
                  <button
                    onClick={() => { mortgageProperty(space.id); closeModals(); }}
                    style={{
                      padding: '9px 14px',
                      borderRadius: 10,
                      border: '1px solid #7f1d1d',
                      background: '#450a0a',
                      color: '#fca5a5',
                      fontSize: 11, fontWeight: 700, cursor: 'pointer',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5,
                    }}
                  >
                    <Lock size={12}/> Hipotecar
                  </button>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
