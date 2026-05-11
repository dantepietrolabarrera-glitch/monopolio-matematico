import type { BoardSpace, OwnedProperty, Player } from '../types';
import { boardSpaces, TOTAL_SPACES } from '../data/boardSpaces';

// ============================================================
// MOVEMENT
// ============================================================

export const movePlayer = (
  currentPosition: number,
  diceValue: number
): { newPosition: number; passedStart: boolean } => {
  const newPosition = (currentPosition + diceValue) % TOTAL_SPACES;
  const passedStart = currentPosition + diceValue >= TOTAL_SPACES;
  return { newPosition, passedStart };
};

// ============================================================
// RENT CALCULATION
// ============================================================

export const calculateRent = (
  space: BoardSpace,
  owner: Player,
  allProperties: OwnedProperty[],
  diceValue: number
): number => {
  if (space.type === 'service') {
    const ownedServices = allProperties.filter(
      (p) => p.ownerId === owner.id && boardSpaces[p.spaceId].type === 'service'
    );
    const multiplier = ownedServices.length >= 2 ? 10 : (space.serviceMultiplier || 4);
    return diceValue * multiplier;
  }

  const owned = allProperties.find((p) => p.spaceId === space.id);
  if (!owned || !space.rent) return 0;

  // Check if owner owns all of the same color
  const sameColorSpaces = boardSpaces.filter(
    (s) => s.color === space.color && s.type === 'property'
  );
  const ownsAll = sameColorSpaces.every((s) =>
    allProperties.some((p) => p.spaceId === s.id && p.ownerId === owner.id)
  );

  if (owned.skyscraper > 0) return space.rent[5] || space.rent[space.rent.length - 1];
  if (owned.houses > 0) return space.rent[owned.houses] || space.rent[space.rent.length - 1];
  if (ownsAll) return (space.rent[0] || 0) * 2;
  return space.rent[0] || 0;
};

// ============================================================
// BUILDING COSTS
// ============================================================

export const HOUSE_COST = 250;
export const SKYSCRAPER_COST = 1200;

// ============================================================
// CAN BUY
// ============================================================

export const canBuyProperty = (
  space: BoardSpace,
  player: Player,
  allProperties: OwnedProperty[]
): boolean => {
  if (space.type !== 'property' && space.type !== 'service') return false;
  if (!space.price) return false;
  if (player.lapsCompleted < 1) return false;
  if (player.money < space.price) return false;
  const alreadyOwned = allProperties.some((p) => p.spaceId === space.id);
  return !alreadyOwned;
};

// ============================================================
// NET WORTH
// ============================================================

export const calculateNetWorth = (player: Player, properties: OwnedProperty[]): number => {
  let worth = player.money;
  properties
    .filter((p) => p.ownerId === player.id)
    .forEach((p) => {
      const space = boardSpaces[p.spaceId];
      if (!space) return;
      if (p.mortgaged) {
        worth += (space.mortgage || 0);
      } else {
        worth += (space.price || 0);
        worth += p.houses * HOUSE_COST;
        worth += p.skyscraper * SKYSCRAPER_COST;
      }
    });
  return worth;
};

// ============================================================
// DICE
// ============================================================

export const rollDie = (): number => Math.floor(Math.random() * 6) + 1;

// ============================================================
// BOT DECISION
// ============================================================

export const botShouldBuy = (space: BoardSpace, player: Player): boolean => {
  if (!space.price) return false;
  return player.money > space.price * 2;
};
