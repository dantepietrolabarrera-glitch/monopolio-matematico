import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Trash2, Play, ArrowLeft } from 'lucide-react';
import { useGameStore } from '../../store/gameStore';
import { characters } from '../../data/characters';
import type { DifficultyLevel, Sublevel } from '../../types';

const DIFFICULTY_INFO: Record<DifficultyLevel, { label: string; desc: string; emoji: string }> = {
  primaria: { label: 'Primaria', desc: 'Aritmética, geometría básica', emoji: '🌱' },
  secundaria: { label: 'Secundaria', desc: 'Álgebra, trigonometría, estadística', emoji: '📐' },
  universidad: { label: 'Universidad', desc: 'Cálculo, álgebra lineal, EDOs', emoji: '🎓' },
};

const SUBLEVEL_INFO: Record<Sublevel, { label: string; emoji: string }> = {
  basico: { label: 'Básico', emoji: '🟢' },
  intermedio: { label: 'Intermedio', emoji: '🟡' },
  dificil: { label: 'Difícil', emoji: '🔴' },
};

export function SetupScreen() {
  const {
    players,
    difficulty,
    sublevel,
    setDifficulty,
    setSublevel,
    addPlayer,
    removePlayer,
    startGame,
  } = useGameStore();

  const [newPlayerName, setNewPlayerName] = useState('');
  const [selectedChar, setSelectedChar] = useState(characters[0].id);

  const usedChars = players.map((p) => p.characterId);
  const availableChars = characters.filter((c) => !usedChars.includes(c.id));

  const handleAddPlayer = () => {
    if (!newPlayerName.trim()) return;
    const charId = usedChars.includes(selectedChar)
      ? availableChars[0]?.id || characters[0].id
      : selectedChar;
    addPlayer(newPlayerName.trim(), charId);
    setNewPlayerName('');
    const nextAvail = characters.find((c) => c.id !== charId && !usedChars.includes(c.id));
    if (nextAvail) setSelectedChar(nextAvail.id);
  };

  const canStart = players.length >= 1;

  return (
    <div className="min-h-screen bg-game-bg text-white p-6 overflow-y-auto">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => useGameStore.setState({ phase: 'splash' })}
            className="text-green-400 hover:text-green-300 flex items-center gap-1"
          >
            <ArrowLeft size={20} /> Atrás
          </button>
          <div>
            <h1 className="text-3xl font-bold text-neon-green">Configurar Partida</h1>
            <p className="text-gray-400">Monopolio Matemático</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Left column */}
          <div className="space-y-6">
            {/* Difficulty */}
            <section>
              <h2 className="text-xl font-bold text-neon-cyan mb-3">Nivel de Dificultad</h2>
              <div className="space-y-2">
                {(Object.keys(DIFFICULTY_INFO) as DifficultyLevel[]).map((level) => {
                  const info = DIFFICULTY_INFO[level];
                  const isSelected = difficulty === level;
                  return (
                    <motion.button
                      key={level}
                      onClick={() => setDifficulty(level)}
                      className={`w-full text-left p-4 rounded-xl border-2 transition-colors ${
                        isSelected
                          ? 'border-neon-green bg-green-900/30 text-white'
                          : 'border-gray-700 bg-gray-900/30 text-gray-400 hover:border-gray-500'
                      }`}
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{info.emoji}</span>
                        <div>
                          <div className="font-bold">{info.label}</div>
                          <div className="text-sm opacity-70">{info.desc}</div>
                        </div>
                        {isSelected && (
                          <div className="ml-auto text-neon-green">✓</div>
                        )}
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </section>

            {/* Sublevel */}
            <section>
              <h2 className="text-xl font-bold text-neon-cyan mb-3">Subnivel</h2>
              <div className="flex gap-3">
                {(Object.keys(SUBLEVEL_INFO) as Sublevel[]).map((sub) => {
                  const info = SUBLEVEL_INFO[sub];
                  const isSelected = sublevel === sub;
                  return (
                    <motion.button
                      key={sub}
                      onClick={() => setSublevel(sub)}
                      className={`flex-1 py-3 rounded-xl border-2 font-bold transition-colors ${
                        isSelected
                          ? 'border-neon-cyan bg-blue-900/30 text-white'
                          : 'border-gray-700 bg-gray-900/30 text-gray-400 hover:border-gray-500'
                      }`}
                      whileHover={{ scale: 1.02 }}
                    >
                      <div>{info.emoji}</div>
                      <div className="text-sm mt-1">{info.label}</div>
                    </motion.button>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Right column - Players */}
          <div className="space-y-6">
            <section>
              <h2 className="text-xl font-bold text-neon-cyan mb-3">
                Jugadores ({players.length}/6)
              </h2>

              {/* Player list */}
              <div className="space-y-2 mb-4 min-h-[100px]">
                {players.length === 0 && (
                  <div className="text-gray-500 text-sm text-center py-6 border border-dashed border-gray-700 rounded-xl">
                    Agrega al menos 1 jugador<br />
                    <span className="text-xs">(los bots completarán hasta 2 jugadores)</span>
                  </div>
                )}
                {players.map((player) => {
                  const char = characters.find((c) => c.id === player.characterId);
                  return (
                    <motion.div
                      key={player.id}
                      className="flex items-center gap-3 p-3 rounded-xl border border-gray-700 bg-gray-900/30"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                    >
                      <div
                        className="w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold"
                        style={{ background: char?.bgColor }}
                      >
                        {char?.emoji}
                      </div>
                      <div className="flex-1">
                        <div className="font-bold">{player.name}</div>
                        <div className="text-xs text-gray-400">{char?.name}</div>
                      </div>
                      <button
                        onClick={() => removePlayer(player.id)}
                        className="text-red-400 hover:text-red-300 p-1"
                      >
                        <Trash2 size={16} />
                      </button>
                    </motion.div>
                  );
                })}
              </div>

              {/* Add player form */}
              {players.length < 6 && (
                <div className="border border-dashed border-green-700/50 rounded-xl p-4 space-y-3">
                  <h3 className="text-sm font-bold text-green-400">Agregar Jugador</h3>
                  <input
                    type="text"
                    value={newPlayerName}
                    onChange={(e) => setNewPlayerName(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddPlayer()}
                    placeholder="Nombre del jugador..."
                    className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-neon-green"
                    maxLength={20}
                  />

                  {/* Character select */}
                  <div className="grid grid-cols-4 gap-2">
                    {characters.map((char) => {
                      const isUsed = usedChars.includes(char.id);
                      const isSelected = selectedChar === char.id;
                      return (
                        <button
                          key={char.id}
                          onClick={() => !isUsed && setSelectedChar(char.id)}
                          disabled={isUsed}
                          className={`relative p-2 rounded-lg border transition-all ${
                            isSelected && !isUsed
                              ? 'border-neon-green scale-110'
                              : isUsed
                              ? 'border-gray-800 opacity-40 cursor-not-allowed'
                              : 'border-gray-700 hover:border-gray-500'
                          }`}
                          title={char.name}
                        >
                          <div
                            className="w-8 h-8 mx-auto rounded-full flex items-center justify-center text-sm"
                            style={{ background: char.bgColor }}
                          >
                            {char.emoji}
                          </div>
                          <div className="text-xs text-center mt-1 truncate text-gray-400">
                            {char.name.split(' ')[0]}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    onClick={handleAddPlayer}
                    disabled={!newPlayerName.trim()}
                    className="w-full py-2 rounded-lg font-bold flex items-center justify-center gap-2 transition-colors bg-green-700 hover:bg-green-600 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <Plus size={18} />
                    Agregar Jugador
                  </button>
                </div>
              )}
            </section>
          </div>
        </div>

        {/* Start button */}
        <motion.div className="mt-8 text-center">
          <p className="text-gray-400 text-sm mb-4">
            {!canStart
              ? 'Agrega al menos 1 jugador para comenzar'
              : `${players.length} jugador(es) humano(s) + bots hasta 2 total`}
          </p>
          <motion.button
            onClick={startGame}
            disabled={!canStart}
            className="px-16 py-4 text-xl font-bold rounded-2xl flex items-center gap-3 mx-auto"
            style={{
              background: canStart
                ? 'linear-gradient(135deg, #00ff88, #00cc66)'
                : '#374151',
              color: canStart ? '#0a1628' : '#6b7280',
              boxShadow: canStart ? '0 0 30px rgba(0, 255, 136, 0.4)' : 'none',
            }}
            whileHover={canStart ? { scale: 1.05 } : {}}
            whileTap={canStart ? { scale: 0.98 } : {}}
          >
            <Play size={24} />
            ¡INICIAR PARTIDA!
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
