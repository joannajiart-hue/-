import {
  HamsterSaveState,
  INITIAL_GAME_STATE,
  MAX_LITTER,
  MAX_WEIGHT,
  MIN_WEIGHT,
} from '../types/game';

const STORAGE_KEY = 'hamster_mansion_simulator_save_v1';

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

/**
 * Load saved game from localStorage.
 * IMPORTANT: Strictly freezes all stats while closed — NO offline time deduction or progression!
 */
export function loadGameState(): HamsterSaveState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...INITIAL_GAME_STATE };

    const parsed = JSON.parse(raw) as Partial<HamsterSaveState>;
    const litter = Array.isArray(parsed.litter)
      ? parsed.litter.slice(0, MAX_LITTER)
      : [];

    return {
      adopted: Boolean(parsed.adopted),
      name: typeof parsed.name === 'string' && parsed.name.trim() ? parsed.name : '团子',
      breed: parsed.breed ?? INITIAL_GAME_STATE.breed,
      hunger: clamp(
        typeof parsed.hunger === 'number' ? parsed.hunger : INITIAL_GAME_STATE.hunger,
        0,
        100
      ),
      thirst: clamp(
        typeof parsed.thirst === 'number' ? parsed.thirst : INITIAL_GAME_STATE.thirst,
        0,
        100
      ),
      cleanliness: clamp(
        typeof parsed.cleanliness === 'number'
          ? parsed.cleanliness
          : INITIAL_GAME_STATE.cleanliness,
        0,
        100
      ),
      weight: clamp(
        typeof parsed.weight === 'number' ? parsed.weight : INITIAL_GAME_STATE.weight,
        MIN_WEIGHT,
        MAX_WEIGHT
      ),
      coins: Math.max(0, typeof parsed.coins === 'number' ? parsed.coins : 0),
      litter,
      ownedWallpapers:
        Array.isArray(parsed.ownedWallpapers) && parsed.ownedWallpapers.length > 0
          ? parsed.ownedWallpapers
          : [...INITIAL_GAME_STATE.ownedWallpapers],
      ownedBottles:
        Array.isArray(parsed.ownedBottles) && parsed.ownedBottles.length > 0
          ? parsed.ownedBottles
          : [...INITIAL_GAME_STATE.ownedBottles],
      ownedToys:
        Array.isArray(parsed.ownedToys) && parsed.ownedToys.length > 0
          ? parsed.ownedToys
          : [...INITIAL_GAME_STATE.ownedToys],
      equipped: {
        wallpaper: parsed.equipped?.wallpaper ?? INITIAL_GAME_STATE.equipped.wallpaper,
        bottle: parsed.equipped?.bottle ?? INITIAL_GAME_STATE.equipped.bottle,
        toy: parsed.equipped?.toy ?? INITIAL_GAME_STATE.equipped.toy,
      },
    };
  } catch {
    return { ...INITIAL_GAME_STATE };
  }
}

export function saveGameState(state: HamsterSaveState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}
