// ============================================================
// CORE GAME TYPES
// ============================================================

export type CardType = 'basic' | 'intermediate' | 'advanced' | 'riddle' | 'vector';
export type SpaceType = 'property' | 'service' | 'tax' | 'card' | 'jail' | 'go-to-jail' | 'start' | 'free-parking';
export type PropertyColor = 'yellow' | 'orange' | 'red' | 'purple' | 'blue' | 'green' | 'brown' | 'gray';
export type DifficultyLevel = 'primaria' | 'secundaria' | 'universidad';
export type Sublevel = 'basico' | 'intermedio' | 'dificil';
export type GamePhase = 'splash' | 'setup' | 'playing' | 'gameover';

// ============================================================
// BOARD SPACE
// ============================================================

export interface BoardSpace {
  id: number;
  name: string;
  type: SpaceType;
  color?: PropertyColor;
  price?: number;
  rent?: number[];
  mortgage?: number;
  level?: 'basic' | 'intermediate' | 'advanced';
  icon?: string;
  description?: string;
  cardType?: CardType;
  colorDot?: string;
  serviceMultiplier?: number;
  taxAmount?: number;
  isCorner?: boolean;
  image?: string; // path relative to /public
}

// ============================================================
// PROPERTY OWNERSHIP
// ============================================================

export interface OwnedProperty {
  spaceId: number;
  ownerId: string;
  houses: number;    // 0-4 houses
  skyscraper: number; // 0-1 skyscraper
  mortgaged: boolean;
}

// ============================================================
// QUESTION / CARD
// ============================================================

export interface Question {
  id: string;
  question: string;
  mathExpression?: string; // KaTeX string
  options: string[];
  correctIndex: number;
  explanation: string;
  steps?: string[];        // Step-by-step solution shown after answering
  topic: string;
  level: DifficultyLevel;
  sublevel: Sublevel;
  cardType: CardType;
}

// ============================================================
// CHARACTER
// ============================================================

export interface Character {
  id: string;
  name: string;
  role: string;
  nationality: string;
  knownFor: string;
  color: string;
  emoji: string;
  bgColor: string;
  textColor: string;
}

// ============================================================
// PLAYER
// ============================================================

export interface Player {
  id: string;
  name: string;
  characterId: string;
  money: number;
  position: number;
  lapsCompleted: number;
  inJail: boolean;
  jailTurns: number;
  isBot: boolean;
  isBankrupt: boolean;
  score: number;
  questionsAnswered: number;
  questionsCorrect: number;
  color: string;
  emoji: string;
}

// ============================================================
// GAME STATE
// ============================================================

export interface GameState {
  phase: GamePhase;
  players: Player[];
  currentPlayerIndex: number;
  properties: OwnedProperty[];
  difficulty: DifficultyLevel;
  sublevel: Sublevel;
  turnPhase: TurnPhase;
  currentCard: Question | null;
  currentCardType: CardType | null;
  diceValue: number | null;
  lastDiceRoll: number | null;
  message: string;
  log: GameLogEntry[];
  selectedSpace: BoardSpace | null;
  showCardModal: boolean;
  showPropertyModal: boolean;
  showSpaceModal: boolean;
  winner: Player | null;
  turnNumber: number;
  pendingRent: { amount: number; ownerId: string } | null;
  vectorAnswered: boolean;
  vectorCorrect: boolean | null;
  pendingPurchase: BoardSpace | null;
  showPurchaseModal: boolean;
}

export type TurnPhase =
  | 'idle'
  | 'vector-card'
  | 'vector-result'
  | 'rolling'
  | 'moving'
  | 'space-action'
  | 'card-draw'
  | 'card-result'
  | 'pay-rent'
  | 'buy-property'
  | 'jail'
  | 'end-turn';

// ============================================================
// GAME LOG
// ============================================================

export interface GameLogEntry {
  id: string;
  timestamp: number;
  playerId: string;
  playerName: string;
  message: string;
  type: 'move' | 'buy' | 'rent' | 'correct' | 'wrong' | 'fine' | 'collect' | 'jail' | 'info';
  amount?: number;
}

// ============================================================
// ROOM (MULTIPLAYER)
// ============================================================

export interface GameRoom {
  id: string;
  code: string;
  hostId: string;
  players: Player[];
  gameState: GameState;
  createdAt: number;
}

// ============================================================
// STORE ACTIONS
// ============================================================

export interface GameStore extends GameState {
  // Setup
  setDifficulty: (level: DifficultyLevel) => void;
  setSublevel: (sub: Sublevel) => void;
  addPlayer: (name: string, characterId: string) => void;
  removePlayer: (id: string) => void;
  startGame: () => void;
  resetGame: () => void;

  // Turn flow
  drawVectorCard: () => void;
  answerQuestion: (selectedIndex: number) => void;
  rollDice: () => void;
  endTurn: () => void;

  // Actions
  buyProperty: (spaceId: number) => void;
  mortgageProperty: (spaceId: number) => void;
  buildHouse: (spaceId: number) => void;
  buildSkyscraper: (spaceId: number) => void;
  payJailFine: () => void;
  selectSpace: (space: BoardSpace | null) => void;
  closeModals: () => void;
  confirmPurchase: () => void;
  declinePurchase: () => void;
  payRent: () => void;
  addLogEntry: (entry: Omit<GameLogEntry, 'id' | 'timestamp'>) => void;
}
