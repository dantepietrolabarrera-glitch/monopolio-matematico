import { useGameStore } from './store/gameStore';
import { SplashScreen } from './components/screens/SplashScreen';
import { SetupScreen } from './components/screens/SetupScreen';
import { GameScreen } from './components/screens/GameScreen';
import { AnimatePresence } from 'framer-motion';

function App() {
  const phase = useGameStore((s) => s.phase);

  return (
    <AnimatePresence mode="wait">
      {phase === 'splash' && <SplashScreen key="splash" />}
      {phase === 'setup' && <SetupScreen key="setup" />}
      {(phase === 'playing' || phase === 'gameover') && <GameScreen key="game" />}
    </AnimatePresence>
  );
}

export default App;
