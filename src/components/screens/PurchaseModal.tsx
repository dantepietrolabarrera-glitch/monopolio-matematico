import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '../../store/gameStore';
import { formatMoney } from '../../utils/mathHelpers';

const COLOR_HEX: Record<string, string> = {
  yellow: '#fbbf24',
  orange: '#f97316',
  red: '#ef4444',
  blue: '#3b82f6',
  green: '#22c55e',
  purple: '#a855f7',
};

export function PurchaseModal() {
  const { showPurchaseModal, pendingPurchase, players, currentPlayerIndex, confirmPurchase, declinePurchase } = useGameStore();

  if (!showPurchaseModal || !pendingPurchase) return null;

  const player = players[currentPlayerIndex];
  const space = pendingPurchase;
  const color = space.color ? COLOR_HEX[space.color] || '#22c55e' : '#22c55e';
  const canAfford = player?.money >= (space.price || 0);

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div
          className="max-w-sm w-full rounded-2xl border-2 overflow-hidden"
          style={{
            background: 'linear-gradient(135deg, #0a1628 0%, #0f2614 100%)',
            borderColor: color,
            boxShadow: `0 0 40px ${color}40`,
          }}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.8, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 250 }}
        >
          {/* Color strip */}
          {space.color && <div className="h-4 w-full" style={{ background: color }} />}

          <div className="p-6">
            <div className="text-center mb-4">
              <div className="text-4xl mb-2">{space.icon || '🏠'}</div>
              <h2 className="text-xl font-bold text-white">{space.name}</h2>
              <p className="text-gray-400 text-sm mt-1">{space.description}</p>
            </div>

            {/* Price */}
            <div
              className="text-center py-4 mb-4 rounded-xl"
              style={{ background: `${color}15`, border: `1px solid ${color}30` }}
            >
              <div className="text-gray-400 text-sm">Precio de compra</div>
              <div className="text-3xl font-bold text-neon-gold font-mono">
                {formatMoney(space.price || 0)}
              </div>
              <div className="text-sm text-gray-400 mt-1">
                Tu dinero: {formatMoney(player?.money || 0)}
              </div>
              {canAfford && (
                <div className="text-xs text-green-400 mt-1">
                  Te quedarán: {formatMoney((player?.money || 0) - (space.price || 0))}
                </div>
              )}
            </div>

            {/* Rent preview */}
            {space.rent && space.rent[0] > 0 && (
              <div className="text-center mb-4">
                <div className="text-xs text-gray-500">Renta inicial: {formatMoney(space.rent[0])}</div>
              </div>
            )}

            {/* Buttons */}
            <div className="flex gap-3">
              <motion.button
                onClick={declinePurchase}
                className="flex-1 py-3 rounded-xl font-bold border border-gray-700 text-gray-400 hover:bg-gray-800"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                No, gracias
              </motion.button>
              <motion.button
                onClick={confirmPurchase}
                disabled={!canAfford}
                className="flex-1 py-3 rounded-xl font-bold transition-all"
                style={{
                  background: canAfford ? `linear-gradient(135deg, ${color}, ${color}cc)` : '#374151',
                  color: canAfford ? '#fff' : '#6b7280',
                  boxShadow: canAfford ? `0 0 20px ${color}40` : 'none',
                }}
                whileHover={canAfford ? { scale: 1.02 } : {}}
                whileTap={canAfford ? { scale: 0.98 } : {}}
              >
                {canAfford ? '✅ ¡Comprar!' : '💸 Sin fondos'}
              </motion.button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
