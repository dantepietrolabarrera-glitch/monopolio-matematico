import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useGameStore } from '../../store/gameStore';
import { formatMoney } from '../../utils/mathHelpers';

const LOG_COLORS: Record<string, string> = {
  move: '#60a5fa', buy: '#34d399', rent: '#f97316',
  correct: '#22c55e', wrong: '#ef4444', fine: '#f59e0b',
  collect: '#a78bfa', jail: '#6b7280', info: '#9ca3af',
};

export function BankBot() {
  const { log } = useGameStore();
  const [open, setOpen] = useState(false);

  const recentLog = [...log].reverse().slice(0, 20);

  return (
    <div style={{ borderRadius: 12, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.06)', background: '#050d05' }}>
      {/* Toggle header */}
      <button
        onClick={() => setOpen(v => !v)}
        style={{
          width: '100%', padding: '8px 12px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          background: 'none', border: 'none', cursor: 'pointer',
          borderBottom: open ? '1px solid rgba(255,255,255,0.05)' : 'none',
        }}
      >
        <span style={{ fontSize: 9, fontWeight: 700, color: '#4b5563', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
          Registro del juego
        </span>
        {open
          ? <ChevronUp size={12} color="#4b5563"/>
          : <ChevronDown size={12} color="#4b5563"/>}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            key="log"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            style={{ overflow: 'hidden' }}
          >
            <div style={{ maxHeight: 180, overflowY: 'auto' }}>
              {recentLog.length === 0 ? (
                <div style={{ padding: '10px 12px', fontSize: 10, color: '#374151', textAlign: 'center' }}>
                  El juego comenzará pronto...
                </div>
              ) : (
                recentLog.map(entry => (
                  <motion.div
                    key={entry.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    style={{
                      padding: '5px 12px',
                      display: 'flex', alignItems: 'flex-start', gap: 7,
                      borderBottom: '1px solid rgba(255,255,255,0.03)',
                    }}
                  >
                    <div style={{
                      width: 6, height: 6, borderRadius: '50%', flexShrink: 0, marginTop: 4,
                      background: LOG_COLORS[entry.type] || '#9ca3af',
                    }}/>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <span style={{ fontSize: 10, fontWeight: 700, color: LOG_COLORS[entry.type] }}>
                        {entry.playerName}
                      </span>
                      <span style={{ fontSize: 10, color: '#6b7280', marginLeft: 4 }}>{entry.message}</span>
                      {entry.amount !== undefined && (
                        <span style={{ fontSize: 10, color: '#ffd700', marginLeft: 4, fontFamily: 'monospace' }}>
                          {entry.amount > 0 ? `+${formatMoney(entry.amount)}` : formatMoney(entry.amount)}
                        </span>
                      )}
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
