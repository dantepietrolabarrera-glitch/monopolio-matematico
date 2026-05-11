export interface GameRecord {
  id: string;
  date: string;
  winner: string;
  winnerChar: string;
  totalPlayers: number;
  difficulty: string;
  turns: number;
  netWorth: number;
}

const KEY = 'mathMonopoly_history';

export function saveGameRecord(record: Omit<GameRecord, 'id' | 'date'>) {
  const history = getHistory();
  const newRecord: GameRecord = {
    ...record,
    id: Math.random().toString(36).slice(2),
    date: new Date().toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' }),
  };
  history.unshift(newRecord);
  localStorage.setItem(KEY, JSON.stringify(history.slice(0, 10)));
  return newRecord;
}

export function getHistory(): GameRecord[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch {
    return [];
  }
}
