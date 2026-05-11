import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import type {
  GameStore,
  GameState,
  Player,
  OwnedProperty,
  DifficultyLevel,
  Sublevel,
  CardType,
  GameLogEntry,
  BoardSpace,
} from '../types';
import { boardSpaces } from '../data/boardSpaces';
import { getCharacter } from '../data/characters';
import { getRandomQuestion } from '../data/questions';
import {
  movePlayer,
  calculateRent,
  canBuyProperty,
  botShouldBuy,
  rollDie,
  HOUSE_COST,
  SKYSCRAPER_COST,
} from '../utils/gameLogic';

// ============================================================
// CONSTANTS
// ============================================================
const BOT_NAMES = ['Bot-Alpha', 'Bot-Beta', 'Bot-Gamma', 'Bot-Delta'];
const CHARACTER_IDS = ['einstein', 'tesla', 'euler', 'newton', 'gauss', 'noether', 'turing', 'curie'];
const STARTING_MONEY = 1500;
const PASS_START_REWARD = 200;
const WRONG_ANSWER_FINE = 75;
const JAIL_EXIT_FEE = 100;

// ============================================================
// INITIAL STATE
// ============================================================
const initialState: GameState = {
  phase: 'splash',
  players: [],
  currentPlayerIndex: 0,
  properties: [],
  difficulty: 'secundaria',
  sublevel: 'basico',
  turnPhase: 'idle',
  currentCard: null,
  currentCardType: null,
  diceValue: null,
  lastDiceRoll: null,
  message: '',
  log: [],
  selectedSpace: null,
  showCardModal: false,
  showPropertyModal: false,
  showSpaceModal: false,
  winner: null,
  turnNumber: 0,
  pendingRent: null,
  vectorAnswered: false,
  vectorCorrect: null,
  pendingPurchase: null,
  showPurchaseModal: false,
};

// ============================================================
// HELPERS
// ============================================================
const createPlayer = (name: string, characterId: string, isBot = false): Player => {
  const char = getCharacter(characterId);
  return {
    id: uuidv4(),
    name,
    characterId,
    money: STARTING_MONEY,
    position: 0,
    lapsCompleted: 0,
    inJail: false,
    jailTurns: 0,
    isBot,
    isBankrupt: false,
    score: 0,
    questionsAnswered: 0,
    questionsCorrect: 0,
    color: char.color,
    emoji: char.emoji,
  };
};

const makeLog = (
  player: Player,
  message: string,
  type: GameLogEntry['type'],
  amount?: number
): GameLogEntry => ({
  id: uuidv4(),
  timestamp: Date.now(),
  playerId: player.id,
  playerName: player.name,
  message,
  type,
  amount,
});

// ============================================================
// STORE
// ============================================================
export const useGameStore = create<GameStore>((set, get) => {

  // ----------------------------------------------------------
  // Internal: process space action (called after movement)
  // ----------------------------------------------------------
  const processSpaceAction = (player: Player, space: BoardSpace) => {
    const { players, currentPlayerIndex, properties, log, difficulty, sublevel } = get();
    const newLog = [...log];
    const newPlayers = [...players];
    const updatedPlayer = { ...player };

    switch (space.type) {
      case 'start':
        set({ turnPhase: 'end-turn', message: 'Aterrizaste en el Inicio. ¡Bien hecho!' });
        break;

      case 'free-parking':
        set({ turnPhase: 'end-turn', message: '¡Parada Libre! Descansa un momento.' });
        break;

      case 'jail':
        set({ turnPhase: 'end-turn', message: 'Solo de visita en la cárcel. ¡Por ahora!' });
        break;

      case 'go-to-jail':
        updatedPlayer.inJail = true;
        updatedPlayer.position = 12;
        updatedPlayer.jailTurns = 0;
        newPlayers[currentPlayerIndex] = updatedPlayer;
        newLog.push(makeLog(player, '¡fue enviado a la cárcel! Retrocede 100 años matemáticos', 'jail'));
        set({
          players: newPlayers,
          log: newLog,
          turnPhase: 'end-turn',
          message: `¡${player.name} va a la cárcel! Retrocede 100 años en las matemáticas.`,
        });
        break;

      case 'tax': {
        const taxAmount = space.taxAmount || 150;
        updatedPlayer.money = Math.max(0, updatedPlayer.money - taxAmount);
        newPlayers[currentPlayerIndex] = updatedPlayer;
        newLog.push(makeLog(player, `pagó S/. ${taxAmount} de impuestos`, 'fine', taxAmount));
        set({
          players: newPlayers,
          log: newLog,
          turnPhase: 'end-turn',
          message: `${player.name} paga S/. ${taxAmount} de impuestos al banco.`,
        });
        break;
      }

      case 'card': {
        const cardType = space.cardType || 'basic';
        const card = getRandomQuestion(cardType, difficulty, sublevel);
        set({
          currentCard: card,
          currentCardType: cardType as CardType,
          showCardModal: true,
          turnPhase: 'card-draw',
          message: `${player.name} tomó una carta ${cardType}!`,
        });
        // Auto-answer for bots
        setTimeout(() => {
          const state = get();
          if (state.players[state.currentPlayerIndex]?.isBot && state.showCardModal && state.currentCard) {
            const correctIdx = state.currentCard.correctIndex;
            const botAnswer = Math.random() < 0.6 ? correctIdx : (correctIdx + 1) % 4;
            state.answerQuestion(botAnswer);
          }
        }, 1200);
        break;
      }

      case 'property':
      case 'service': {
        const existingOwnership = properties.find((p) => p.spaceId === space.id);

        if (!existingOwnership) {
          if (canBuyProperty(space, updatedPlayer, properties)) {
            set({
              turnPhase: 'buy-property',
              pendingPurchase: space,
              showPurchaseModal: true,
              message: `¿Deseas comprar ${space.name} por S/. ${space.price}?`,
            });
            // Auto-decide for bots
            setTimeout(() => {
              const state = get();
              if (state.players[state.currentPlayerIndex]?.isBot && state.showPurchaseModal) {
                const bot = state.players[state.currentPlayerIndex];
                const pending = state.pendingPurchase;
                if (pending && botShouldBuy(pending, bot)) {
                  state.confirmPurchase();
                } else {
                  state.declinePurchase();
                }
              }
            }, 800);
          } else {
            const reason =
              updatedPlayer.lapsCompleted < 1
                ? 'Debes completar al menos una vuelta para comprar propiedades.'
                : `No tienes suficiente dinero para comprar ${space.name}.`;
            set({ turnPhase: 'end-turn', message: reason });
          }
        } else if (existingOwnership.ownerId !== player.id) {
          const owner = players.find((p) => p.id === existingOwnership.ownerId);
          if (!owner || owner.isBankrupt) {
            set({ turnPhase: 'end-turn', message: 'Propiedad hipotecada, no pagas renta.' });
            break;
          }
          const rent = calculateRent(space, owner, properties, get().lastDiceRoll || 1);
          set({
            turnPhase: 'pay-rent',
            pendingRent: { amount: rent, ownerId: owner.id },
            message: `${player.name} debe pagar S/. ${rent} de renta a ${owner.name}`,
          });
          if (player.isBot) {
            setTimeout(() => get().payRent(), 600);
          }
        } else {
          set({ turnPhase: 'end-turn', message: `${player.name} está en su propia propiedad.` });
        }
        break;
      }

      default:
        set({ turnPhase: 'end-turn', message: `${player.name} terminó en ${space.name}.` });
    }
  };

  // ----------------------------------------------------------
  // Internal: process movement
  // ----------------------------------------------------------
  const processMovement = (diceValue: number) => {
    const { players, currentPlayerIndex, log } = get();
    const player = players[currentPlayerIndex];

    if (player.inJail) {
      const newPlayers = [...players];
      newPlayers[currentPlayerIndex] = {
        ...player,
        jailTurns: player.jailTurns + 1,
        inJail: player.jailTurns < 2,
      };
      const newLog = [...log];
      newLog.push(makeLog(player, `está en la cárcel (turno ${player.jailTurns + 1}/3)`, 'jail'));
      set({
        players: newPlayers,
        log: newLog,
        turnPhase: 'end-turn',
        message: `${player.name} está en la cárcel. Paga S/. ${JAIL_EXIT_FEE} para salir o espera hasta 3 turnos.`,
      });
      return;
    }

    const { newPosition, passedStart } = movePlayer(player.position, diceValue);
    const newPlayers = [...players];
    let updatedPlayer = { ...player, position: newPosition };
    const newLog = [...log];

    if (passedStart) {
      updatedPlayer = { ...updatedPlayer, money: updatedPlayer.money + PASS_START_REWARD, lapsCompleted: updatedPlayer.lapsCompleted + 1 };
      newLog.push(makeLog(player, `pasó por el Inicio y recibió S/. ${PASS_START_REWARD}`, 'collect', PASS_START_REWARD));
    }

    newPlayers[currentPlayerIndex] = updatedPlayer;
    const space = boardSpaces[newPosition];

    set({
      players: newPlayers,
      log: newLog,
      turnPhase: 'space-action',
      message: `${player.name} aterrizó en: ${space.name}`,
    });

    setTimeout(() => processSpaceAction(updatedPlayer, space), 600);
  };

  return {
    ...initialState,

    // --------------------------------------------------------
    // SETUP
    // --------------------------------------------------------
    setDifficulty: (level: DifficultyLevel) => set({ difficulty: level }),
    setSublevel: (sub: Sublevel) => set({ sublevel: sub }),

    addPlayer: (name: string, characterId: string) => {
      const { players } = get();
      if (players.length >= 6) return;
      const usedChars = players.map((p) => p.characterId);
      const charId = usedChars.includes(characterId)
        ? CHARACTER_IDS.find((c) => !usedChars.includes(c)) || CHARACTER_IDS[0]
        : characterId;
      const player = createPlayer(name, charId);
      set({ players: [...players, player] });
    },

    removePlayer: (id: string) => {
      set({ players: get().players.filter((p) => p.id !== id) });
    },

    startGame: () => {
      const { players, difficulty, sublevel } = get();
      let activePlayers = [...players];

      const usedChars = activePlayers.map((p) => p.characterId);
      let botIndex = 0;
      while (activePlayers.length < 2 && botIndex < BOT_NAMES.length) {
        const charId = CHARACTER_IDS.find((c) => !usedChars.includes(c)) || CHARACTER_IDS[botIndex % 8];
        const bot = createPlayer(BOT_NAMES[botIndex], charId, true);
        activePlayers.push(bot);
        usedChars.push(charId);
        botIndex++;
      }

      const startLog: GameLogEntry[] = activePlayers.map((p) => ({
        id: uuidv4(),
        timestamp: Date.now(),
        playerId: p.id,
        playerName: p.name,
        message: `recibió S/. ${STARTING_MONEY} del Banco Einstein`,
        type: 'collect' as const,
        amount: STARTING_MONEY,
      }));

      set({
        phase: 'playing',
        players: activePlayers,
        properties: [],
        currentPlayerIndex: 0,
        turnPhase: 'vector-card',
        turnNumber: 1,
        log: startLog,
        message: `¡Comienza el juego! ${activePlayers[0].name}, toma tu carta Vector de Desplazamiento.`,
        winner: null,
        vectorAnswered: false,
        vectorCorrect: null,
        difficulty,
        sublevel,
      });

      setTimeout(() => {
        const state = get();
        if (state.players[state.currentPlayerIndex]?.isBot) {
          state.drawVectorCard();
        }
      }, 500);
    },

    resetGame: () => set({ ...initialState }),

    // --------------------------------------------------------
    // TURN FLOW
    // --------------------------------------------------------
    drawVectorCard: () => {
      const { difficulty, sublevel } = get();
      const card = getRandomQuestion('vector', difficulty, sublevel);
      set({
        currentCard: card,
        currentCardType: 'vector',
        showCardModal: true,
        turnPhase: 'vector-card',
        message: 'Responde la carta Vector de Desplazamiento para avanzar',
      });
    },

    answerQuestion: (selectedIndex: number) => {
      const { currentCard, currentCardType, players, currentPlayerIndex, log } = get();
      if (!currentCard) return;

      const player = players[currentPlayerIndex];
      const isCorrect = selectedIndex === currentCard.correctIndex;
      const newPlayers = [...players];
      const updatedPlayer = {
        ...player,
        questionsAnswered: player.questionsAnswered + 1,
        questionsCorrect: isCorrect ? player.questionsCorrect + 1 : player.questionsCorrect,
      };
      const newLog = [...log];

      if (currentCardType === 'vector') {
        if (isCorrect) {
          newLog.push(makeLog(player, 'respondió correctamente el Vector. ¡Tira el dado!', 'correct'));
          newPlayers[currentPlayerIndex] = updatedPlayer;
          set({
            players: newPlayers,
            showCardModal: false,
            currentCard: null,
            turnPhase: 'rolling',
            vectorAnswered: true,
            vectorCorrect: true,
            log: newLog,
            message: `¡Correcto, ${player.name}! Ahora tira el dado.`,
          });
          setTimeout(() => {
            const state = get();
            if (state.players[state.currentPlayerIndex]?.isBot && state.turnPhase === 'rolling') {
              state.rollDice();
            }
          }, 700);
        } else {
          // Wrong vector: deduct fine, turn ends — no movement
          newPlayers[currentPlayerIndex] = {
            ...updatedPlayer,
            money: Math.max(0, updatedPlayer.money - WRONG_ANSWER_FINE),
          };
          newLog.push(makeLog(player, `falló el Vector y pagó S/. ${WRONG_ANSWER_FINE}. Turno anulado.`, 'wrong', WRONG_ANSWER_FINE));
          set({
            players: newPlayers,
            showCardModal: false,
            currentCard: null,
            turnPhase: 'end-turn',
            vectorAnswered: true,
            vectorCorrect: false,
            log: newLog,
            message: `Respuesta incorrecta. Pagas S/. ${WRONG_ANSWER_FINE} y pierdes el turno.`,
          });
          // Bots auto-end turn
          setTimeout(() => {
            const state = get();
            if (state.players[state.currentPlayerIndex]?.isBot && state.turnPhase === 'end-turn') {
              state.endTurn();
            }
          }, 700);
        }
      } else {
        // Regular card
        if (isCorrect) {
          const reward = currentCardType === 'advanced' ? 200 : currentCardType === 'intermediate' ? 100 : 50;
          newPlayers[currentPlayerIndex] = { ...updatedPlayer, money: updatedPlayer.money + reward };
          newLog.push(makeLog(player, `respondió correctamente. Gana S/. ${reward}`, 'correct', reward));
          set({
            players: newPlayers,
            showCardModal: false,
            currentCard: null,
            turnPhase: 'end-turn',
            log: newLog,
            message: `¡Correcto! Ganas S/. ${reward}. Fin del turno.`,
          });
        } else {
          const fine = WRONG_ANSWER_FINE;
          newPlayers[currentPlayerIndex] = {
            ...updatedPlayer,
            money: Math.max(0, updatedPlayer.money - fine),
          };
          newLog.push(makeLog(player, `falló la carta. Paga S/. ${fine}`, 'wrong', fine));
          set({
            players: newPlayers,
            showCardModal: false,
            currentCard: null,
            turnPhase: 'end-turn',
            log: newLog,
            message: `Respuesta incorrecta. Pagas S/. ${fine}. Fin del turno.`,
          });
        }
      }
    },

    rollDice: () => {
      const { players, currentPlayerIndex } = get();
      const player = players[currentPlayerIndex];

      const diceValue = rollDie();
      set({
        diceValue,
        lastDiceRoll: diceValue,
        turnPhase: 'moving',
        message: `${player.name} sacó un ${diceValue}. ¡Avanzando!`,
      });

      setTimeout(() => processMovement(diceValue), 800);
    },

    endTurn: () => {
      const { players, currentPlayerIndex } = get();
      const activePlayers = players.filter((p) => !p.isBankrupt);

      if (activePlayers.length === 1) {
        set({
          winner: activePlayers[0],
          phase: 'gameover',
          turnPhase: 'idle',
          message: `¡${activePlayers[0].name} GANA el juego!`,
        });
        return;
      }

      let nextIndex = (currentPlayerIndex + 1) % players.length;
      let attempts = 0;
      while (players[nextIndex]?.isBankrupt && attempts < players.length) {
        nextIndex = (nextIndex + 1) % players.length;
        attempts++;
      }

      const nextPlayer = players[nextIndex];
      set({
        currentPlayerIndex: nextIndex,
        turnPhase: 'vector-card',
        turnNumber: get().turnNumber + 1,
        showCardModal: false,
        showPurchaseModal: false,
        currentCard: null,
        currentCardType: null,
        diceValue: null,
        pendingRent: null,
        pendingPurchase: null,
        vectorAnswered: false,
        vectorCorrect: null,
        message: `Turno de ${nextPlayer.name}. Toma tu carta Vector de Desplazamiento.`,
      });

      setTimeout(() => {
        const state = get();
        if (state.players[state.currentPlayerIndex]?.isBot) {
          state.drawVectorCard();
        }
      }, 600);
    },

    // --------------------------------------------------------
    // PROPERTY ACTIONS
    // --------------------------------------------------------
    buyProperty: (spaceId: number) => {
      const { players, currentPlayerIndex, properties, log } = get();
      const player = players[currentPlayerIndex];
      const space = boardSpaces[spaceId];
      if (!space || !space.price) return;

      const newProperty: OwnedProperty = {
        spaceId,
        ownerId: player.id,
        houses: 0,
        skyscraper: 0,
        mortgaged: false,
      };

      const newPlayers = [...players];
      newPlayers[currentPlayerIndex] = { ...player, money: player.money - space.price };
      const newLog = [...log, makeLog(player, `compró ${space.name} por S/. ${space.price}`, 'buy', space.price)];

      set({
        players: newPlayers,
        properties: [...properties, newProperty],
        log: newLog,
        showPurchaseModal: false,
        pendingPurchase: null,
        turnPhase: 'end-turn',
        message: `${player.name} compró ${space.name}!`,
      });
    },

    confirmPurchase: () => {
      const { pendingPurchase } = get();
      if (pendingPurchase) get().buyProperty(pendingPurchase.id);
    },

    declinePurchase: () => {
      set({
        showPurchaseModal: false,
        pendingPurchase: null,
        turnPhase: 'end-turn',
        message: 'Propiedad no comprada.',
      });
    },

    payRent: () => {
      const { players, currentPlayerIndex, pendingRent, log } = get();
      if (!pendingRent) return;

      const player = players[currentPlayerIndex];
      const rentAmount = Math.min(pendingRent.amount, player.money);
      const newPlayers = [...players];

      newPlayers[currentPlayerIndex] = {
        ...player,
        money: player.money - rentAmount,
        isBankrupt: player.money - rentAmount <= 0,
      };

      const ownerIndex = players.findIndex((p) => p.id === pendingRent.ownerId);
      if (ownerIndex >= 0) {
        newPlayers[ownerIndex] = {
          ...players[ownerIndex],
          money: players[ownerIndex].money + rentAmount,
        };
      }

      set({
        players: newPlayers,
        pendingRent: null,
        log: [...log, makeLog(player, `pagó S/. ${rentAmount} de renta`, 'rent', rentAmount)],
        turnPhase: 'end-turn',
        message: `${player.name} pagó S/. ${rentAmount} de renta.`,
      });
    },

    mortgageProperty: (spaceId: number) => {
      const { properties, players, currentPlayerIndex, log } = get();
      const prop = properties.find((p) => p.spaceId === spaceId);
      if (!prop || prop.mortgaged) return;

      const space = boardSpaces[spaceId];
      const mortgageValue = space.mortgage || 0;
      const player = players[currentPlayerIndex];

      const newProperties = properties.map((p) =>
        p.spaceId === spaceId ? { ...p, mortgaged: true } : p
      );
      const newPlayers = [...players];
      newPlayers[currentPlayerIndex] = { ...player, money: player.money + mortgageValue };

      set({
        properties: newProperties,
        players: newPlayers,
        log: [...log, makeLog(player, `hipotecó ${space.name} por S/. ${mortgageValue}`, 'buy', mortgageValue)],
      });
    },

    buildHouse: (spaceId: number) => {
      const { properties, players, currentPlayerIndex } = get();
      const player = players[currentPlayerIndex];
      const prop = properties.find((p) => p.spaceId === spaceId && p.ownerId === player.id);
      if (!prop || prop.houses >= 4 || prop.skyscraper > 0 || player.money < HOUSE_COST) return;

      const newPlayers = [...players];
      newPlayers[currentPlayerIndex] = { ...player, money: player.money - HOUSE_COST };
      set({
        properties: properties.map((p) => p.spaceId === spaceId ? { ...p, houses: p.houses + 1 } : p),
        players: newPlayers,
      });
    },

    buildSkyscraper: (spaceId: number) => {
      const { properties, players, currentPlayerIndex } = get();
      const player = players[currentPlayerIndex];
      const prop = properties.find((p) => p.spaceId === spaceId && p.ownerId === player.id);
      if (!prop || prop.houses < 4 || prop.skyscraper > 0 || player.money < SKYSCRAPER_COST) return;

      const newPlayers = [...players];
      newPlayers[currentPlayerIndex] = { ...player, money: player.money - SKYSCRAPER_COST };
      set({
        properties: properties.map((p) => p.spaceId === spaceId ? { ...p, houses: 0, skyscraper: 1 } : p),
        players: newPlayers,
      });
    },

    payJailFine: () => {
      const { players, currentPlayerIndex, log } = get();
      const player = players[currentPlayerIndex];
      if (player.money < JAIL_EXIT_FEE) return;

      const newPlayers = [...players];
      newPlayers[currentPlayerIndex] = {
        ...player,
        money: player.money - JAIL_EXIT_FEE,
        inJail: false,
        jailTurns: 0,
      };

      set({
        players: newPlayers,
        log: [...log, makeLog(player, `pagó S/. ${JAIL_EXIT_FEE} para salir de la cárcel`, 'fine', JAIL_EXIT_FEE)],
        turnPhase: 'rolling',
        message: `${player.name} pagó la fianza y puede tirar el dado.`,
      });
    },

    // --------------------------------------------------------
    // UI
    // --------------------------------------------------------
    selectSpace: (space) => set({ selectedSpace: space, showSpaceModal: !!space }),

    closeModals: () =>
      set({
        showCardModal: false,
        showPropertyModal: false,
        showSpaceModal: false,
        showPurchaseModal: false,
        selectedSpace: null,
      }),

    addLogEntry: (entry) => {
      const newEntry: GameLogEntry = { ...entry, id: uuidv4(), timestamp: Date.now() };
      set({ log: [...get().log, newEntry] });
    },
  };
});
