import { motion } from 'framer-motion';
import { useGameStore } from '../../store/gameStore';
import { characters } from '../../data/characters';
import { formatMoney } from '../../utils/mathHelpers';
import { calculateNetWorth } from '../../utils/gameLogic';
import { saveGameRecord } from '../../utils/gameHistory';
import { sfx } from '../../utils/audioManager';
import { RotateCcw } from 'lucide-react';
import { useEffect, useRef } from 'react';

export function GameOverScreen() {
  const { players, properties, winner, resetGame, difficulty, turnNumber } = useGameStore();
  const saved = useRef(false);

  const rankings = [...players]
    .filter((p) => !p.isBankrupt || p.id === winner?.id)
    .sort((a, b) => {
      const aNet = calculateNetWorth(a, properties);
      const bNet = calculateNetWorth(b, properties);
      return bNet - aNet;
    });

  const topPlayer = rankings[0];
  const topChar = characters.find((c) => c.id === topPlayer?.characterId);

  useEffect(() => {
    if (!saved.current && topPlayer) {
      saved.current = true;
      sfx.correct();
      saveGameRecord({
        winner: topPlayer.name,
        winnerChar: topPlayer.emoji,
        totalPlayers: players.length,
        difficulty: difficulty || 'secundaria',
        turns: turnNumber,
        netWorth: calculateNetWorth(topPlayer, properties),
      });
    }
  }, []);

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center p-6"
      style={{ background: 'linear-gradient(135deg, #0a1628 0%, #0f2614 50%, #0a1628 100%)' }}
    >
      {/* Fireworks */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {['🎆', '🎇', '✨', '🌟', '⭐'].map((sym, i) => (
          <motion.div
            key={i}
            className="absolute text-4xl"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -100, 0],
              opacity: [0, 1, 0],
              scale: [0, 1, 0],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              delay: i * 0.5,
            }}
          >
            {sym}
          </motion.div>
        ))}
      </div>

      <motion.div
        className="relative z-10 text-center max-w-lg w-full"
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 200 }}
      >
        {/* Trophy */}
        <motion.div
          className="text-8xl mb-4"
          animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.1, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          🏆
        </motion.div>

        <h1
          className="text-4xl font-bold mb-2"
          style={{
            background: 'linear-gradient(135deg, #ffd700, #ff8c00)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}
        >
          ¡JUEGO TERMINADO!
        </h1>

        {topPlayer && (
          <>
            <div
              className="w-24 h-24 rounded-full flex items-center justify-center text-4xl mx-auto my-4 border-4"
              style={{
                background: topChar?.bgColor || topPlayer.color,
                borderColor: '#ffd700',
                boxShadow: '0 0 30px rgba(255, 215, 0, 0.5)',
              }}
            >
              {topChar?.emoji || topPlayer.emoji}
            </div>

            <h2 className="text-2xl font-bold text-white mb-1">{topPlayer.name}</h2>
            <p className="text-gray-400 mb-2">{topChar?.name}</p>
            <p
              className="text-3xl font-bold font-mono mb-6"
              style={{ color: '#ffd700' }}
            >
              {formatMoney(calculateNetWorth(topPlayer, properties))}
            </p>
            <p className="text-gray-400 text-sm mb-6">
              {topPlayer.questionsCorrect}/{topPlayer.questionsAnswered} preguntas correctas
              ({topPlayer.questionsAnswered > 0
                ? Math.round((topPlayer.questionsCorrect / topPlayer.questionsAnswered) * 100)
                : 0}% precisión)
            </p>
          </>
        )}

        {/* Rankings */}
        <div
          className="rounded-2xl border border-gray-700 overflow-hidden mb-8"
          style={{ background: 'rgba(0,0,0,0.5)' }}
        >
          <div className="px-4 py-3 border-b border-gray-700 text-xs font-bold text-gray-400 uppercase tracking-wider">
            Clasificación Final
          </div>
          {rankings.map((player, idx) => {
            const char = characters.find((c) => c.id === player.characterId);
            const netWorth = calculateNetWorth(player, properties);
            return (
              <div
                key={player.id}
                className={`flex items-center gap-3 px-4 py-3 ${
                  idx < rankings.length - 1 ? 'border-b border-gray-800' : ''
                } ${idx === 0 ? 'bg-yellow-900/20' : ''}`}
              >
                <div className={`text-xl font-bold w-8 ${idx === 0 ? 'text-neon-gold' : 'text-gray-500'}`}>
                  #{idx + 1}
                </div>
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center"
                  style={{ background: char?.bgColor || player.color }}
                >
                  {char?.emoji}
                </div>
                <div className="flex-1 text-left">
                  <div className="text-white font-bold text-sm">{player.name}</div>
                  <div className="text-gray-500 text-xs">
                    {player.questionsCorrect}/{player.questionsAnswered} correctas
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-neon-gold font-bold font-mono text-sm">
                    {formatMoney(netWorth)}
                  </div>
                  {player.isBankrupt && (
                    <div className="text-red-400 text-xs">Eliminado</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <motion.button
          onClick={resetGame}
          className="flex items-center gap-3 mx-auto px-10 py-4 rounded-2xl font-bold text-lg"
          style={{
            background: 'linear-gradient(135deg, #00ff88, #00cc66)',
            color: '#0a1628',
            boxShadow: '0 0 30px rgba(0, 255, 136, 0.4)',
          }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.98 }}
        >
          <RotateCcw size={22} />
          Jugar de Nuevo
        </motion.button>
      </motion.div>
    </div>
  );
}
