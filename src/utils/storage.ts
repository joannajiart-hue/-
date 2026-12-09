import {
  FloorToyId,
  HamsterSaveState,
  INITIAL_GAME_STATE,
  MAX_DIARY_ENTRIES,
  MAX_LITTER,
  MAX_WEIGHT,
  MIN_WEIGHT,
} from '../types/game';

const STORAGE_KEY = 'hamster_mansion_simulator_save_v1';

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

/**
 * Load saved game from localStorage with seamless migration.
 * IMPORTANT: Strictly freezes all stats while closed — NO offline time deduction!
 */
export function loadGameState(): HamsterSaveState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...INITIAL_GAME_STATE };

    const parsed = JSON.parse(raw) as Partial<HamsterSaveState> & {
      equipped?: {
        wallpaper?: HamsterSaveState['equipped']['wallpaper'];
        bedding?: HamsterSaveState['equipped']['bedding'];
        bottle?: HamsterSaveState['equipped']['bottle'];
        toy?: FloorToyId;
        placedToys?: FloorToyId[];
      };
    };

    const litter = Array.isArray(parsed.litter)
      ? parsed.litter.slice(0, MAX_LITTER)
      : [];

    const ownedToys: FloorToyId[] =
      Array.isArray(parsed.ownedToys) && parsed.ownedToys.length > 0
        ? parsed.ownedToys
        : [...INITIAL_GAME_STATE.ownedToys];

    let placedToys: FloorToyId[] = [...INITIAL_GAME_STATE.equipped.placedToys];
    if (Array.isArray(parsed.equipped?.placedToys)) {
      placedToys = parsed.equipped.placedToys;
    } else if (parsed.equipped?.toy) {
      placedToys = Array.from(new Set(['WOOD_HOUSE', parsed.equipped.toy]));
    }

    const diary = Array.isArray(parsed.diary)
      ? parsed.diary.slice(0, MAX_DIARY_ENTRIES)
      : [];

    const reachedMilestones = Array.isArray(parsed.reachedMilestones)
      ? parsed.reachedMilestones
      : [];

    return {
      adopted: Boolean(parsed.adopted),
      name:
        typeof parsed.name === 'string' && parsed.name.trim()
          ? parsed.name
          : '团子',
      breed: parsed.breed ?? INITIAL_GAME_STATE.breed,
      hunger: clamp(
        typeof parsed.hunger === 'number'
          ? parsed.hunger
          : INITIAL_GAME_STATE.hunger,
        0,
        100
      ),
      thirst: clamp(
        typeof parsed.thirst === 'number'
          ? parsed.thirst
          : INITIAL_GAME_STATE.thirst,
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
        typeof parsed.weight === 'number'
          ? parsed.weight
          : INITIAL_GAME_STATE.weight,
        MIN_WEIGHT,
        MAX_WEIGHT
      ),
      coins: Math.max(0, typeof parsed.coins === 'number' ? parsed.coins : 0),
      litter,
      ownedWallpapers:
        Array.isArray(parsed.ownedWallpapers) && parsed.ownedWallpapers.length > 0
          ? parsed.ownedWallpapers
          : [...INITIAL_GAME_STATE.ownedWallpapers],
      ownedBeddings:
        Array.isArray(parsed.ownedBeddings) && parsed.ownedBeddings.length > 0
          ? parsed.ownedBeddings
          : [...INITIAL_GAME_STATE.ownedBeddings],
      ownedBottles:
        Array.isArray(parsed.ownedBottles) && parsed.ownedBottles.length > 0
          ? parsed.ownedBottles
          : [...INITIAL_GAME_STATE.ownedBottles],
      ownedToys,
      equipped: {
        wallpaper:
          parsed.equipped?.wallpaper ?? INITIAL_GAME_STATE.equipped.wallpaper,
        bedding:
          parsed.equipped?.bedding ?? INITIAL_GAME_STATE.equipped.bedding,
        bottle: parsed.equipped?.bottle ?? INITIAL_GAME_STATE.equipped.bottle,
        placedToys,
      },
      diary,
      hasUnreadDiary: Boolean(parsed.hasUnreadDiary),
      reachedMilestones,
      sweetBuffRemainingSec: Math.max(
        0,
        typeof parsed.sweetBuffRemainingSec === 'number'
          ? parsed.sweetBuffRemainingSec
          : 0
      ),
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

const ALBUM_STORAGE_KEY = 'hamster_mansion_album_v1';

export function loadAlbumPhotos(): import('../types/game').AlbumPhoto[] {
  try {
    const raw = localStorage.getItem(ALBUM_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item) =>
          item &&
          typeof item.id === 'string' &&
          typeof item.thumbDataUrl === 'string'
      )
      .slice(0, 12);
  } catch {
    return [];
  }
}

export function saveAlbumPhotos(
  photos: import('../types/game').AlbumPhoto[]
): boolean {
  const trimmed = photos.slice(0, 12);
  for (let limit = trimmed.length; limit >= 0; limit--) {
    try {
      localStorage.setItem(
        ALBUM_STORAGE_KEY,
        JSON.stringify(trimmed.slice(0, limit))
      );
      return limit === trimmed.length;
    } catch {
      // If localStorage quota is full, progressively drop oldest photos
    }
  }
  return false;
}

