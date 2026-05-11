import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, XCircle, Lightbulb } from 'lucide-react';
import { useGameStore } from '../../store/gameStore';
import { sfx } from '../../utils/audioManager';
import katex from 'katex';

const CARD_COLORS: Record<string, { border: string; bg: string; label: string; accent: string }> = {
  basic: { border: '#22c55e', bg: '#052e16', label: '🟢 BÁSICO', accent: '#22c55e' },
  intermediate: { border: '#fbbf24', bg: '#1c1600', label: '🟡 INTERMEDIO', accent: '#fbbf24' },
  advanced: { border: '#ef4444', bg: '#1c0000', label: '🔴 AVANZADO', accent: '#ef4444' },
  riddle: { border: '#a855f7', bg: '#0f0a1e', label: '❓ ACERTIJO', accent: '#a855f7' },
  vector: { border: '#00ffff', bg: '#001a1a', label: '↗️ VECTOR DE DESPLAZAMIENTO', accent: '#00ffff' },
};

export function CardModal() {
  const {
    showCardModal,
    currentCard,
    currentCardType,
    players,
    currentPlayerIndex,
    answerQuestion,
  } = useGameStore();

  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const mathRef = useRef<HTMLDivElement>(null);

  const currentPlayer = players[currentPlayerIndex];
  const cardStyle = currentCardType ? CARD_COLORS[currentCardType] : CARD_COLORS.basic;

  useEffect(() => {
    setSelectedOption(null);
    setRevealed(false);
  }, [currentCard]);

  // Render KaTeX
  useEffect(() => {
    if (currentCard?.mathExpression && mathRef.current) {
      try {
        mathRef.current.innerHTML = katex.renderToString(currentCard.mathExpression, {
          throwOnError: false,
          displayMode: true,
        });
      } catch {
        if (mathRef.current) {
          mathRef.current.textContent = currentCard.mathExpression;
        }
      }
    }
  }, [currentCard]);

  if (!showCardModal || !currentCard || !currentCardType) return null;

  const handleSelect = (idx: number) => {
    if (revealed) return;
    setSelectedOption(idx);
    setRevealed(true);
    const isCorrect = idx === currentCard?.correctIndex;
    if (isCorrect) sfx.correct(); else sfx.wrong();
    setTimeout(() => {
      answerQuestion(idx);
    }, 1500);
  };

  const getOptionStyle = (idx: number): string => {
    if (!revealed) {
      return 'border-gray-700 bg-gray-900/50 hover:border-gray-500 hover:bg-gray-800/50 cursor-pointer';
    }
    if (idx === currentCard.correctIndex) {
      return 'border-green-500 bg-green-900/40 text-green-300';
    }
    if (idx === selectedOption && idx !== currentCard.correctIndex) {
      return 'border-red-500 bg-red-900/40 text-red-300';
    }
    return 'border-gray-800 bg-gray-900/20 opacity-50';
  };

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        {/* Card flip animation */}
        <motion.div
          className="max-w-md w-full rounded-3xl border-2 overflow-hidden"
          style={{
            background: `linear-gradient(135deg, ${cardStyle.bg} 0%, #0a1628 100%)`,
            borderColor: cardStyle.border,
            boxShadow: `0 0 40px ${cardStyle.border}50, 0 0 80px ${cardStyle.border}20`,
          }}
          initial={{ scale: 0.5, rotateY: 180, opacity: 0 }}
          animate={{ scale: 1, rotateY: 0, opacity: 1 }}
          exit={{ scale: 0.5, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 200, damping: 20 }}
        >
          {/* Card header */}
          <div
            className="px-6 py-4 flex justify-between items-center"
            style={{ background: `${cardStyle.border}20`, borderBottom: `1px solid ${cardStyle.border}40` }}
          >
            <div>
              <div className="text-lg font-bold" style={{ color: cardStyle.accent }}>
                {cardStyle.label}
              </div>
              <div className="text-xs text-gray-400">
                {currentPlayer?.name} · {currentCard.topic}
              </div>
            </div>
            <div
              className="text-3xl font-mono font-bold opacity-30 select-none"
              style={{ color: cardStyle.accent }}
            >
              ?
            </div>
          </div>

          {/* Card body */}
          <div className="p-6 space-y-4">
            {/* Question */}
            <p className="text-white font-medium text-base leading-relaxed">
              {currentCard.question}
            </p>

            {/* Math expression */}
            {currentCard.mathExpression && (
              <div
                className="py-4 px-4 rounded-xl text-center overflow-x-auto"
                style={{
                  background: `${cardStyle.border}10`,
                  border: `1px solid ${cardStyle.border}30`,
                }}
              >
                <div
                  ref={mathRef}
                  className="text-white katex-display"
                  style={{ fontSize: '1.2em' }}
                />
              </div>
            )}

            {/* Options */}
            <div className="space-y-2">
              {currentCard.options.map((option, idx) => (
                <motion.button
                  key={idx}
                  className={`w-full p-3 rounded-xl border-2 text-left flex items-center gap-3 transition-all font-medium ${getOptionStyle(idx)}`}
                  onClick={() => handleSelect(idx)}
                  whileHover={!revealed ? { scale: 1.01 } : {}}
                  whileTap={!revealed ? { scale: 0.99 } : {}}
                >
                  <span
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold flex-shrink-0"
                    style={{
                      background:
                        revealed && idx === currentCard.correctIndex
                          ? '#22c55e'
                          : revealed && idx === selectedOption
                          ? '#ef4444'
                          : `${cardStyle.border}30`,
                      color: 'white',
                    }}
                  >
                    {['A', 'B', 'C', 'D'][idx]}
                  </span>
                  <span className="flex-1">{option}</span>
                  {revealed && idx === currentCard.correctIndex && (
                    <CheckCircle className="text-green-400 flex-shrink-0" size={18} />
                  )}
                  {revealed && idx === selectedOption && idx !== currentCard.correctIndex && (
                    <XCircle className="text-red-400 flex-shrink-0" size={18} />
                  )}
                </motion.button>
              ))}
            </div>

            {/* Step-by-step solution — auto-shown after answering */}
            {revealed && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                style={{
                  borderRadius: 12, overflow: 'hidden',
                  border: `1px solid ${cardStyle.border}25`,
                  background: `${cardStyle.border}08`,
                }}
              >
                {/* Header */}
                <div style={{
                  padding: '6px 12px',
                  borderBottom: `1px solid ${cardStyle.border}20`,
                  display: 'flex', alignItems: 'center', gap: 6,
                }}>
                  <Lightbulb size={13} color={cardStyle.accent}/>
                  <span style={{ fontSize: 10, fontWeight: 700, color: cardStyle.accent, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                    Resolución
                  </span>
                </div>

                {/* Steps */}
                {currentCard.steps && currentCard.steps.length > 0 ? (
                  <div style={{ padding: '8px 12px', display: 'flex', flexDirection: 'column', gap: 5 }}>
                    {currentCard.steps.map((step, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                        <span style={{
                          fontSize: 9, fontWeight: 800, color: cardStyle.accent,
                          fontFamily: 'monospace', flexShrink: 0,
                          background: `${cardStyle.border}18`, borderRadius: 4,
                          padding: '1px 5px', marginTop: 1,
                        }}>{i + 1}</span>
                        <span style={{ fontSize: 11, color: '#d1d5db', lineHeight: 1.5 }}>{step}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ padding: '8px 12px', fontSize: 11, color: '#9ca3af', lineHeight: 1.5 }}>
                    {currentCard.explanation}
                  </div>
                )}
              </motion.div>
            )}

            {/* Result message */}
            {revealed && (
              <motion.div
                className="text-center py-2"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.3, type: 'spring' }}
              >
                {selectedOption === currentCard.correctIndex ? (
                  <div className="text-green-400 font-bold text-lg">
                    ✨ ¡Correcto! ✨
                  </div>
                ) : (
                  <div className="text-red-400 font-bold text-lg">
                    ❌ Incorrecto
                  </div>
                )}
              </motion.div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
