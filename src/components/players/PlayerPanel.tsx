import { motion } from 'framer-motion';
import { useGameStore } from '../../store/gameStore';
import { formatMoney } from '../../utils/mathHelpers';
import { characters } from '../../data/characters';
import { boardSpaces } from '../../data/boardSpaces';

export function PlayerPanel() {
  const { players, currentPlayerIndex, properties, turnPhase } = useGameStore();

  return (
    <div className="space-y-2 w-full">
      {players.map((player, idx) => {
        const char = characters.find((c) => c.id === player.characterId);
        const isCurrentTurn = idx === currentPlayerIndex && !player.isBankrupt;
        const ownedCount = properties.filter((p) => p.ownerId === player.id).length;

        return (
          <motion.div
            key={player.id}
            className={`rounded-xl border p-3 transition-all ${
              isCurrentTurn
                ? 'border-neon-cyan bg-cyan-900/10'
                : player.isBankrupt
                ? 'border-gray-800 bg-gray-900/30 opacity-50'
                : 'border-gray-800 bg-gray-900/20'
            }`}
            animate={isCurrentTurn ? { boxShadow: ['0 0 10px #00ffff30', '0 0 20px #00ffff50', '0 0 10px #00ffff30'] } : {}}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <div className="flex items-center gap-3">
              {/* Avatar */}
              <div className="relative">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold border-2"
                  style={{
                    background: char?.bgColor || player.color,
                    borderColor: isCurrentTurn ? '#00ffff' : 'transparent',
                    boxShadow: isCurrentTurn ? '0 0 10px #00ffff50' : 'none',
                  }}
                >
                  {char?.emoji || player.emoji}
                </div>
                {player.isBot && (
                  <div className="absolute -bottom-1 -right-1 text-[8px] bg-gray-700 rounded-full px-1 text-gray-300">
                    BOT
                  </div>
                )}
                {player.inJail && (
                  <div className="absolute -top-1 -right-1 text-sm">🔒</div>
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1">
                  <span className="font-bold text-sm text-white truncate">{player.name}</span>
                  {isCurrentTurn && (
                    <span className="text-neon-cyan text-xs animate-pulse">▶</span>
                  )}
                </div>
                <div className="text-xs text-gray-400 truncate">{char?.name}</div>

                {/* Stats row */}
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-neon-gold font-bold text-sm font-mono">
                    {formatMoney(player.money)}
                  </span>
                </div>

                {/* Position and properties */}
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-[10px] text-gray-500">
                    📍 {boardSpaces[player.position]?.name?.substring(0, 12) || 'Inicio'}
                  </span>
                  {ownedCount > 0 && (
                    <span className="text-[10px] text-green-500">
                      🏠 {ownedCount}
                    </span>
                  )}
                  {player.lapsCompleted > 0 && (
                    <span className="text-[10px] text-blue-400">
                      🔄 {player.lapsCompleted}
                    </span>
                  )}
                </div>
              </div>

              {/* Accuracy */}
              {player.questionsAnswered > 0 && (
                <div className="text-right">
                  <div
                    className="text-sm font-bold"
                    style={{
                      color:
                        player.questionsCorrect / player.questionsAnswered > 0.7
                          ? '#22c55e'
                          : '#ef4444',
                    }}
                  >
                    {Math.round((player.questionsCorrect / player.questionsAnswered) * 100)}%
                  </div>
                  <div className="text-[9px] text-gray-500">precisión</div>
                </div>
              )}
            </div>

            {/* Bankrupt badge */}
            {player.isBankrupt && (
              <div className="mt-2 text-center text-xs text-red-400 font-bold">
                💸 ELIMINADO
              </div>
            )}

            {/* Current turn phase indicator */}
            {isCurrentTurn && (
              <div className="mt-2 text-center">
                <span
                  className="text-[10px] px-2 py-0.5 rounded-full font-bold"
                  style={{ background: '#00ffff20', color: '#00ffff' }}
                >
                  {turnPhase === 'vector-card' && '↗️ Toma Vector'}
                  {turnPhase === 'vector-result' && '❌ Paga multa o Acertijo'}
                  {turnPhase === 'rolling' && '🎲 Tira el dado'}
                  {turnPhase === 'moving' && '🚀 Moviendo...'}
                  {turnPhase === 'space-action' && '📍 Acción de casilla'}
                  {turnPhase === 'card-draw' && '🃏 Resuelve la carta'}
                  {turnPhase === 'pay-rent' && '💸 Paga renta'}
                  {turnPhase === 'buy-property' && '🏠 ¿Comprar?'}
                  {turnPhase === 'end-turn' && '✅ Turno terminado'}
                  {turnPhase === 'jail' && '🔒 En la cárcel'}
                  {turnPhase === 'idle' && '⌛ Esperando'}
                </span>
              </div>
            )}
          </motion.div>
        );
      })}
    </div>
  );
}
