import { motion } from 'framer-motion';
import { useGameStore } from '../../store/gameStore';
import { getHistory } from '../../utils/gameHistory';
import { Trophy, Clock, Users } from 'lucide-react';

export function SplashScreen() {
  const goToSetup = () => {
    useGameStore.setState({ phase: 'setup' });
  };

  const history = getHistory();

  return (
    <div className="min-h-screen bg-game-bg flex flex-col items-center justify-center relative overflow-hidden">
      {/* Animated background math symbols */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {['∫', 'π', '∑', '√', '∞', 'Δ', '∇', 'λ', 'θ', 'φ', '∂', '≡', 'α', 'β', 'γ', 'σ'].map((sym, i) => (
          <motion.div
            key={i}
            className="absolute font-bold select-none"
            style={{
              left: `${(i * 6.5) % 100}%`,
              top: `${(i * 7.3) % 100}%`,
              fontSize: `${1.5 + (i % 3)}rem`,
              color: i % 3 === 0 ? '#00ff8820' : i % 3 === 1 ? '#00ffff15' : '#ffd70015',
            }}
            animate={{
              y: [0, -25, 0],
              opacity: [0.05, 0.2, 0.05],
              rotate: [0, 20, -20, 0],
            }}
            transition={{
              duration: 5 + i * 0.4,
              repeat: Infinity,
              delay: i * 0.25,
            }}
          >
            {sym}
          </motion.div>
        ))}
      </div>

      {/* Grid lines overlay (math paper effect) */}
      <div
        className="absolute inset-0 pointer-events-none opacity-5"
        style={{
          backgroundImage: 'linear-gradient(#00ff88 1px, transparent 1px), linear-gradient(90deg, #00ff88 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      <div className="relative z-10 w-full max-w-5xl px-6 flex flex-col lg:flex-row items-center gap-12">
        {/* Left: Main content */}
        <motion.div
          className="flex-1 text-center lg:text-left"
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
        >
          {/* Logo */}
          <motion.div
            className="text-7xl mb-4 inline-block"
            animate={{ rotate: [0, 5, -5, 0], scale: [1, 1.05, 1] }}
            transition={{ duration: 4, repeat: Infinity }}
          >
            🧠
          </motion.div>

          <motion.h1
            className="text-7xl font-bold mb-1 font-game leading-none"
            style={{
              background: 'linear-gradient(135deg, #00ff88, #00ffff, #ffd700)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              textShadow: 'none',
            }}
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
          >
            MONOPOLIO
          </motion.h1>

          <motion.h2
            className="text-4xl font-bold mb-4"
            style={{ color: '#00ffff', textShadow: '0 0 20px #00ffff50' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            MATEMÁTICO
          </motion.h2>

          <motion.p
            className="text-green-400 text-lg mb-2 font-medium"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
          >
            Aprende · Invierte · Conquista
          </motion.p>

          <motion.p
            className="text-gray-400 text-sm mb-8 max-w-md leading-relaxed"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9 }}
          >
            El juego de tablero donde resuelves ejercicios matemáticos para avanzar,
            comprar universidades e inventos científicos. De Primaria a Universidad.
          </motion.p>

          {/* Card type pills */}
          <motion.div
            className="flex flex-wrap justify-center lg:justify-start gap-2 mb-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.0 }}
          >
            {[
              { icon: '🟢', label: 'Básico', color: '#22c55e' },
              { icon: '🟡', label: 'Intermedio', color: '#fbbf24' },
              { icon: '🔴', label: 'Avanzado', color: '#ef4444' },
              { icon: '❓', label: 'Acertijos', color: '#a855f7' },
              { icon: '↗️', label: 'Vectores', color: '#00ffff' },
            ].map((item) => (
              <div
                key={item.label}
                className="flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium"
                style={{
                  background: item.color + '20',
                  border: `1px solid ${item.color}50`,
                  color: item.color,
                }}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </div>
            ))}
          </motion.div>

          {/* Start button */}
          <motion.button
            onClick={goToSetup}
            className="px-14 py-4 text-xl font-bold rounded-2xl relative overflow-hidden"
            style={{
              background: 'linear-gradient(135deg, #00ff88, #00cc66)',
              color: '#0a1628',
              boxShadow: '0 0 40px rgba(0, 255, 136, 0.4)',
            }}
            whileHover={{ scale: 1.05, boxShadow: '0 0 60px rgba(0, 255, 136, 0.6)' }}
            whileTap={{ scale: 0.97 }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2 }}
          >
            <span className="relative z-10">¡COMENZAR PARTIDA!</span>
            <motion.div
              className="absolute inset-0 bg-white opacity-0"
              whileHover={{ opacity: 0.1 }}
            />
          </motion.button>

          <motion.p
            className="mt-4 text-gray-600 text-xs"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.4 }}
          >
            4–6 jugadores · Soles Peruanos (S/.) · Música clásica incluida
          </motion.p>
        </motion.div>

        {/* Right: Game History (La Estructura de Inicio) */}
        <motion.div
          className="w-full lg:w-80 flex-shrink-0"
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
        >
          <div
            className="rounded-2xl border overflow-hidden"
            style={{
              background: 'rgba(0,0,0,0.6)',
              borderColor: '#ffd70040',
              backdropFilter: 'blur(10px)',
            }}
          >
            {/* Header */}
            <div
              className="px-5 py-4 flex items-center gap-3"
              style={{
                background: 'linear-gradient(135deg, #ffd70015, #ffd70005)',
                borderBottom: '1px solid #ffd70030',
              }}
            >
              <Trophy className="text-neon-gold" size={20} />
              <div>
                <div className="text-neon-gold font-bold text-sm">La Estructura de Inicio</div>
                <div className="text-gray-500 text-xs">Historial de partidas</div>
              </div>
            </div>

            <div className="p-4">
              {history.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-4xl mb-3">🎲</div>
                  <p className="text-gray-500 text-sm">Sin partidas registradas.</p>
                  <p className="text-gray-600 text-xs mt-1">¡Juega tu primera partida!</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {history.map((record, i) => (
                    <motion.div
                      key={record.id}
                      className="rounded-xl p-3"
                      style={{
                        background: i === 0 ? 'rgba(255, 215, 0, 0.08)' : 'rgba(255,255,255,0.03)',
                        border: `1px solid ${i === 0 ? '#ffd70030' : '#ffffff10'}`,
                      }}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5 + i * 0.1 }}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          {i === 0 && <span className="text-neon-gold text-xs">👑</span>}
                          <span className="text-white text-sm font-medium">
                            {record.winnerChar} {record.winner}
                          </span>
                        </div>
                        <span
                          className="text-xs font-mono font-bold"
                          style={{ color: '#00ff88' }}
                        >
                          S/. {record.netWorth.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-gray-500">
                        <span className="flex items-center gap-1">
                          <Clock size={10} />
                          {record.date}
                        </span>
                        <span className="flex items-center gap-1">
                          <Users size={10} />
                          {record.totalPlayers} jugadores
                        </span>
                        <span>{record.difficulty}</span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}

              {/* Stats summary */}
              {history.length > 0 && (
                <div
                  className="mt-4 pt-3 flex justify-between text-xs text-gray-600"
                  style={{ borderTop: '1px solid #ffffff10' }}
                >
                  <span>Total partidas: <b className="text-gray-400">{history.length}</b></span>
                  <span>
                    Ganador frecuente:{' '}
                    <b className="text-neon-gold">
                      {(() => {
                        const freq: Record<string, number> = {};
                        history.forEach(r => { freq[r.winner] = (freq[r.winner] || 0) + 1; });
                        return Object.entries(freq).sort((a, b) => b[1] - a[1])[0]?.[0] || '-';
                      })()}
                    </b>
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Floating math equation */}
          <motion.div
            className="mt-4 text-center"
            animate={{ opacity: [0.4, 0.8, 0.4] }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            <span className="text-gray-700 text-sm font-mono">
              E = mc² · ∑∫∇ · φ(x) = λx
            </span>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
