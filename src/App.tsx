import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AdoptionModal } from './components/AdoptionModal';
import { AlbumModal } from './components/AlbumModal';
import { DiaryModal } from './components/DiaryModal';
import {
  PixelAlbumIcon,
  PixelBottleIcon,
  PixelCameraIcon,
  PixelCoinIcon,
  PixelDiaryIcon,
  PixelHamsterIcon,
  PixelSeedIcon,
  PixelSparkleIcon,
  PixelSpeakerIcon,
  PixelStoreIcon,
  PixelWheelIcon,
} from './components/PixelIcons';
import { PolaroidPreviewModal } from './components/PolaroidPreviewModal';
import { ShopModal } from './components/ShopModal';
import { SnackTrayPopover } from './components/SnackTrayPopover';
import {
  WheelCountdownOverlay,
  WheelResultModal,
} from './components/WheelMiniGameOverlay';
import {
  CANVAS_H,
  CANVAS_W,
  getHamsterScreenBounds,
  HamsterRuntime,
  isoToScreen,
  renderMansionScene,
  screenToIsoFloor,
} from './engine/pixelRenderer';
import {
  AlbumPhoto,
  BeddingId,
  BottleId,
  BREED_PALETTES,
  DIARY_COPY_POOL,
  DiaryEntry,
  DiaryEventType,
  evaluateWheelRushResult,
  FloatingFeedback,
  FloorToyId,
  getActionPolaroidStamp,
  HamsterAction,
  HamsterBreedId,
  HamsterSaveState,
  INITIAL_GAME_STATE,
  LitterItem,
  MAX_ALBUM_PHOTOS,
  MAX_DIARY_ENTRIES,
  MAX_LITTER,
  MAX_WEIGHT,
  MIN_WEIGHT,
  PET_COOLDOWN_MS,
  PolaroidDraft,
  PolaroidFilterId,
  ShopItem,
  SnackItemConfig,
  WallpaperId,
  WEIGHT_DIARY_COPY,
  WEIGHT_MILESTONES,
  WHEEL_DURATION_MS,
  WheelRushTierResult,
} from './types/game';
import { soundEngine } from './utils/sound';
import {
  clamp,
  loadAlbumPhotos,
  loadGameState,
  saveAlbumPhotos,
  saveGameState,
} from './utils/storage';

const FOOD_BOWL_STAND = { u: 6.5, v: 6.9 };
const WATER_BOTTLE_STAND = { u: 5.4, v: 1.45 };
const WHEEL_SPOT = { u: 2.1, v: 2.0 };
const HOUSE_NAP_SPOT = { u: 2.7, v: 7.4 };
const WINDOW_GAZE_SPOT = { u: 1.3, v: 4.8 };
const SAND_BATH_SPOT = { u: 7.6, v: 2.3 };
const BURROW_NAP_SPOT = { u: 4.5, v: 3.9 };

interface HdFloatingTextItem {
  id: string;
  kind: 'TEXT' | 'COIN' | 'ZZZ';
  text: string;
  color: string;
  xPct: number;
  yPct: number;
  delayMs: number;
  expiresAt: number;
}

type PendingTargetAction =
  | 'NONE'
  | 'EAT'
  | 'DRINK'
  | 'WHEEL_PLAYER'
  | 'AUTO_DRINK'
  | 'AUTO_SNIFF'
  | 'AUTO_WHEEL'
  | 'AUTO_NAP'
  | 'AUTO_WINDOW'
  | 'AUTO_SANDBATH'
  | 'AUTO_BURROW';

function randomWalkableSpot(): { u: number; v: number } {
  for (let attempt = 0; attempt < 20; attempt++) {
    const u = 1.6 + Math.random() * 6.8;
    const v = 1.6 + Math.random() * 6.8;
    const nearWheel = Math.hypot(u - 2.1, v - 2.0) < 1.5;
    const nearHouse = Math.hypot(u - 1.8, v - 7.6) < 1.7;
    const nearBowl = Math.hypot(u - 7.6, v - 6.9) < 1.5;
    const nearSand = Math.hypot(u - 7.6, v - 2.3) < 1.5;
    const nearSeesaw = Math.hypot(u - 5.3, v - 4.6) < 1.3;
    const nearBridge = Math.hypot(u - 3.6, v - 5.6) < 1.3;
    const nearPot = Math.hypot(u - 4.7, v - 8.6) < 1.3;
    if (
      !nearWheel &&
      !nearHouse &&
      !nearBowl &&
      !nearSand &&
      !nearSeesaw &&
      !nearBridge &&
      !nearPot
    ) {
      return { u, v };
    }
  }
  return { u: 4.5, v: 3.4 };
}

function getRoutineStatusText(action: HamsterAction): string {
  switch (action) {
    case 'GROOMING':
      return '搓脸洗脸中 ♪';
    case 'NAPPING':
      return '窝门口打盹 Zzz';
    case 'BURROW_NAP':
      return '垫料打盹露屁屁 Zzz';
    case 'SURPRISED_ROLL':
      return '吓了一跳滚成球！';
    case 'WINDOW_GAZING':
      return '窗边晒太阳发呆';
    case 'SAND_BATHING':
      return '浴沙打滚洗澡中';
    case 'SNIFFING':
      return '食盆边嗅一嗅';
    case 'EATING':
      return '捧着零食咔嚓吃';
    case 'DRINKING':
      return '水壶边咕嘟喝水';
    case 'WHEEL':
      return '跑轮狂奔玩耍中';
    case 'PETTED':
      return '被摸摸好开心';
    case 'WALKING':
      return '豪宅溜达散步中';
    case 'IDLE':
    default:
      return '软糯发呆中';
  }
}

function formatDiaryTime(): string {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

function appendDiaryToState(
  prev: HamsterSaveState,
  eventType: DiaryEventType,
  isDiaryOpen: boolean,
  customText?: string
): HamsterSaveState {
  let text = customText ?? '';
  if (!text && eventType !== 'WEIGHT') {
    const pool = DIARY_COPY_POOL[eventType];
    const lastText = prev.diary[0]?.text;
    const candidates = pool.filter((line) => line !== lastText);
    const source = candidates.length > 0 ? candidates : pool;
    text = source[Math.floor(Math.random() * source.length)];
  }
  if (!text) return prev;

  const entry: DiaryEntry = {
    id: `diary-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: formatDiaryTime(),
    eventType,
    text,
  };

  return {
    ...prev,
    diary: [entry, ...prev.diary].slice(0, MAX_DIARY_ENTRIES),
    hasUnreadDiary: isDiaryOpen ? prev.hasUnreadDiary : true,
  };
}

function applyWeightMilestoneDiary(
  prev: HamsterSaveState,
  nextWeight: number,
  isDiaryOpen: boolean
): HamsterSaveState {
  let updated = prev;
  for (const m of WEIGHT_MILESTONES) {
    if (nextWeight >= m && !updated.reachedMilestones.includes(m)) {
      updated = {
        ...updated,
        reachedMilestones: [...updated.reachedMilestones, m],
      };
      const copy = WEIGHT_DIARY_COPY[m];
      if (copy) {
        updated = appendDiaryToState(updated, 'WEIGHT', isDiaryOpen, copy);
      }
    }
  }
  return updated;
}

/** Sprout-Lands style 10-tick segmented pixel meter */
const PixelMeter: React.FC<{
  label: string;
  value: number;
  fillColor: string;
  highlightColor: string;
  alert: boolean;
}> = ({ label, value, fillColor, highlightColor, alert }) => {
  const filledTicks = Math.round((value / 100) * 10);
  return (
    <div className="pixel-biscuit-inset w-full min-w-0 px-1.5 py-1">
      <div className="flex justify-between items-center text-xs font-bold mb-1 tabular-nums">
        <span className="text-[#5E3F2B]">{label}</span>
        <span className={alert ? 'text-[#B53D2E]' : 'text-[#4D3322]'}>
          {value}/100
        </span>
      </div>
      <div
        className="grid grid-cols-10 gap-[3px] p-[3px] bg-[#6D4E3B]"
        aria-label={`${label} ${value}/100`}
      >
        {Array.from({ length: 10 }).map((_, idx) => {
          const active = idx < filledTicks;
          const tickFill = active
            ? alert
              ? '#D96452'
              : fillColor
            : '#836A5C';
          const tickTop = active
            ? alert
              ? '#F39484'
              : highlightColor
            : '#6F584B';
          return (
            <div
              key={idx}
              className="h-3 transition-colors duration-200"
              style={{
                backgroundColor: tickFill,
                borderTop: `2px solid ${tickTop}`,
              }}
            />
          );
        })}
      </div>
    </div>
  );
};

export default function App() {
  const [gameState, setGameState] = useState<HamsterSaveState>(() => loadGameState());
  const [showAdoption, setShowAdoption] = useState<boolean>(() => !loadGameState().adopted);
  const [showShop, setShowShop] = useState<boolean>(false);
  const [showDiary, setShowDiary] = useState<boolean>(false);
  const [showAlbum, setShowAlbum] = useState<boolean>(false);
  const [albumPhotos, setAlbumPhotos] = useState<AlbumPhoto[]>(() =>
    loadAlbumPhotos()
  );
  const [polaroidDraft, setPolaroidDraft] = useState<PolaroidDraft | null>(null);
  const [cameraFlash, setCameraFlash] = useState<boolean>(false);
  const [showSnackTray, setShowSnackTray] = useState<boolean>(false);
  const [muted, setMuted] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);
  const [cursorMode, setCursorMode] = useState<'default' | 'pointer'>('default');
  const [isWheelRunning, setIsWheelRunning] = useState<boolean>(false);
  const [wheelPhase, setWheelPhase] = useState<'IDLE' | 'RUNNING' | 'RESULT'>('IDLE');
  const [wheelTapCount, setWheelTapCount] = useState<number>(0);
  const [wheelRemainingMs, setWheelRemainingMs] = useState<number>(WHEEL_DURATION_MS);
  const [wheelResult, setWheelResult] = useState<WheelRushTierResult | null>(null);
  const [statusFloatDeltas, setStatusFloatDeltas] = useState<{
    id: string;
    coinsText?: string;
    hungerText?: string;
    thirstText?: string;
  } | null>(null);
  const [routineLabel, setRoutineLabel] = useState<string>('软糯发呆中');
  const [hdFloats, setHdFloats] = useState<HdFloatingTextItem[]>([]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const snackTrayWrapperRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef<HamsterSaveState>(gameState);
  stateRef.current = gameState;
  const showDiaryRef = useRef<boolean>(showDiary);
  showDiaryRef.current = showDiary;

  const lastPetRewardAtRef = useRef<number>(0);
  const petCountRef = useRef<number>(0);
  const lastPlayerInteractionAtRef = useRef<number>(performance.now());
  const nextBurrowIdleThresholdRef = useRef<number>(15000 + Math.random() * 5000);
  const toastTimerRef = useRef<number | null>(null);
  const wheelEndTimerRef = useRef<number | null>(null);
  const statusFloatTimerRef = useRef<number | null>(null);
  const wheelPhaseRef = useRef<'IDLE' | 'RUNNING' | 'RESULT'>('IDLE');
  const wheelTapCountRef = useRef<number>(0);
  const wheelEndAtRef = useRef<number>(0);
  const lastCountdownSyncAtRef = useRef<number>(0);
  const lastRainbowStarAtRef = useRef<number>(0);
  const lastSweetBuffParticleAtRef = useRef<number>(0);
  const recentTextSlotsRef = useRef<
    Array<{ xPct: number; yPct: number; scheduledAt: number }>
  >([]);
  const pendingMealFinishRef = useRef<{
    text: string;
    color: string;
    extraText?: { text: string; color: string };
    coinsDeltaText?: string;
    hungerDeltaText?: string;
    bonusCoins?: number;
    kind: 'NORMAL' | 'BUFF' | 'JACKPOT';
    triggered: boolean;
  } | null>(null);
  const pendingActionRef = useRef<PendingTargetAction>('NONE');
  const lastDisplayedActionRef = useRef<HamsterAction>('IDLE');

  const hamsterRef = useRef<HamsterRuntime>({
    u: 4.6,
    v: 3.6,
    targetU: 4.6,
    targetV: 3.6,
    facing: 1,
    action: 'IDLE',
    actionUntil: 0,
    walkFrame: 0,
    squashY: 1,
    squashVel: 0,
    wheelAngle: 0,
    lastHappyParticleAt: 0,
    lastRoutineParticleAt: 0,
    nextIdleDecisionAt: performance.now() + 2200,
    nextRoutineAt: performance.now() + 8500,
    blinkUntil: 0,
    nextBlinkAt: performance.now() + 2500,
    wheelPaused: false,
    wheelTapCount: 0,
    wheelTapImpulse: 0,
    rainbowStarsUntil: 0,
    eatingSnack: 'SUNFLOWER_SEED',
    eatStartedAt: 0,
  });

  const feedbacksRef = useRef<FloatingFeedback[]>([]);
  const hoverRef = useRef<{ litterId: string | null; hamster: boolean }>({
    litterId: null,
    hamster: false,
  });

  const showToastMessage = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2400);
  }, []);

  const pushFeedback = useCallback(
    (
      kind: FloatingFeedback['kind'],
      text: string,
      color: string,
      u: number,
      v: number,
      z = 16
    ) => {
      const now = performance.now();
      if (kind === 'TEXT' || kind === 'COIN' || kind === 'ZZZ') {
        const p = isoToScreen(u, v, z);
        const rawXPct = clamp((p.x / CANVAS_W) * 100, 16, 84);
        const baseYPct = clamp((p.y / CANVAS_H) * 100, 14, 86);

        recentTextSlotsRef.current = recentTextSlotsRef.current.filter(
          (slot) => now - slot.scheduledAt < 750
        );
        const nearbyCount = recentTextSlotsRef.current.filter(
          (slot) => Math.abs(slot.xPct - rawXPct) < 28
        ).length;

        const yPct = clamp(baseYPct - nearbyCount * 9.5, 10, 86);
        const delayMs = nearbyCount * 200;
        const durationMs = 1450;
        const expiresAt = now + delayMs + durationMs + 60;

        recentTextSlotsRef.current.push({
          xPct: rawXPct,
          yPct,
          scheduledAt: now,
        });

        const item: HdFloatingTextItem = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          kind,
          text: text || (kind === 'ZZZ' ? 'Z' : ''),
          color,
          xPct: rawXPct,
          yPct,
          delayMs,
          expiresAt,
        };

        setHdFloats((prev) => [...prev.filter((f) => f.expiresAt > now), item]);
        window.setTimeout(() => {
          const t = performance.now();
          setHdFloats((prev) => prev.filter((f) => f.expiresAt > t));
        }, delayMs + durationMs + 80);
        return;
      }

      feedbacksRef.current.push({
        id: `${Date.now()}-${Math.random()}`,
        kind,
        text,
        color,
        u,
        v,
        z,
        createdAt: now,
      });
    },
    []
  );

  // Auto-save to localStorage whenever state changes (no offline decay)
  useEffect(() => {
    saveGameState(gameState);
  }, [gameState]);

  // Core 10s decay (hunger -1, thirst -1)
  useEffect(() => {
    if (!gameState.adopted) return;
    const id = window.setInterval(() => {
      setGameState((prev) => ({
        ...prev,
        hunger: clamp(prev.hunger - 1, 0, 100),
        thirst: clamp(prev.thirst - 1, 0, 100),
      }));
    }, 10000);
    return () => window.clearInterval(id);
  }, [gameState.adopted]);

  // Core 35s litter drop (max 5, each -20 cleanliness)
  useEffect(() => {
    if (!gameState.adopted) return;
    const id = window.setInterval(() => {
      setGameState((prev) => {
        if (prev.litter.length >= MAX_LITTER) return prev;
        const spot = randomWalkableSpot();
        const newItem: LitterItem = {
          id: `lit-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          u: spot.u,
          v: spot.v,
          kind: Math.random() < 0.55 ? 'POOP' : 'SEED_SHELL',
        };
        const nextLitter = [...prev.litter, newItem];
        return {
          ...prev,
          litter: nextLitter,
          cleanliness: clamp(prev.cleanliness - 20, 0, 100),
        };
      });
    }, 35000);
    return () => window.clearInterval(id);
  }, [gameState.adopted]);

  // Core 20s Healthy Happy growth (+1g up to 130g + happy coins)
  useEffect(() => {
    if (!gameState.adopted) return;
    const id = window.setInterval(() => {
      const cur = stateRef.current;
      const isHappy =
        cur.hunger >= 60 && cur.thirst >= 60 && cur.cleanliness >= 60;
      if (!isHappy) return;

      const coinGain = cur.weight < 60 ? 5 : cur.weight < 100 ? 10 : 20;
      setGameState((prev) => {
        if (prev.hunger < 60 || prev.thirst < 60 || prev.cleanliness < 60) {
          return prev;
        }
        const nextWeight = clamp(prev.weight + 1, MIN_WEIGHT, MAX_WEIGHT);
        const updated = {
          ...prev,
          weight: nextWeight,
          coins: prev.coins + coinGain,
        };
        return applyWeightMilestoneDiary(updated, nextWeight, showDiaryRef.current);
      });

      const h = hamsterRef.current;
      soundEngine.playHappyBonus();
      pushFeedback('COIN', `+${coinGain}`, '#FFD447', h.u, h.v, 22);
      pushFeedback('FLOWER', '', '#FF9EBB', h.u - 0.5, h.v + 0.3, 18);
    }, 20000);
    return () => window.clearInterval(id);
  }, [gameState.adopted, pushFeedback]);

  // Core 15s Neglected weight loss (-1g down to 20g when hunger < 30 or thirst < 30)
  useEffect(() => {
    if (!gameState.adopted) return;
    const id = window.setInterval(() => {
      setGameState((prev) => {
        if (prev.hunger >= 30 && prev.thirst >= 30) return prev;
        if (prev.weight <= MIN_WEIGHT) return prev;
        return {
          ...prev,
          weight: clamp(prev.weight - 1, MIN_WEIGHT, MAX_WEIGHT),
        };
      });
    }, 15000);
    return () => window.clearInterval(id);
  }, [gameState.adopted]);

  // 60s Strawberry Sweet Buff countdown (only ticks while open — freezes on close!)
  const hasSweetBuff = gameState.sweetBuffRemainingSec > 0;
  useEffect(() => {
    if (!gameState.adopted || !hasSweetBuff) return;
    const id = window.setInterval(() => {
      setGameState((prev) =>
        prev.sweetBuffRemainingSec > 0
          ? { ...prev, sweetBuffRemainingSec: prev.sweetBuffRemainingSec - 1 }
          : prev
      );
    }, 1000);
    return () => window.clearInterval(id);
  }, [gameState.adopted, hasSweetBuff]);

  // Close snack tray when clicking outside it
  useEffect(() => {
    if (!showSnackTray) return;
    const handleOutside = (e: PointerEvent) => {
      if (
        snackTrayWrapperRef.current &&
        !snackTrayWrapperRef.current.contains(e.target as Node)
      ) {
        setShowSnackTray(false);
      }
    };
    window.addEventListener('pointerdown', handleOutside);
    return () => window.removeEventListener('pointerdown', handleOutside);
  }, [showSnackTray]);

  // Main 60fps animation & autonomous hamster daily-routine brain loop
  useEffect(() => {
    let rafId = 0;
    let prevTime = performance.now();
    let lastWheelTick = 0;

    const triggerAutonomousRoutine = (now: number, cur: HamsterSaveState, h: HamsterRuntime) => {
      const isNeglected =
        cur.hunger < 30 || cur.thirst < 30 || cur.cleanliness <= 40;
      const placed = cur.equipped.placedToys;

      type RoutineChoice =
        | 'GROOM'
        | 'DRINK'
        | 'SNIFF'
        | 'WINDOW'
        | 'WHEEL'
        | 'NAP'
        | 'SANDBATH';

      const choices: RoutineChoice[] = ['GROOM', 'DRINK', 'SNIFF', 'WINDOW'];
      if (!isNeglected) {
        choices.push('WHEEL');
        // Bias toward adorable grooming & props slightly
        choices.push('GROOM');
      }
      if (placed.includes('WOOD_HOUSE')) {
        choices.push('NAP');
      }
      if (placed.includes('SAND_BATH')) {
        choices.push('SANDBATH', 'SANDBATH');
      }

      const pick = choices[Math.floor(Math.random() * choices.length)];
      h.nextRoutineAt = now + 8000 + Math.random() * 7000;

      if (pick === 'GROOM') {
        h.action = 'GROOMING';
        h.actionUntil = now + 3200;
        h.squashY = 0.86;
        h.squashVel = 1.2;
        h.lastRoutineParticleAt = now - 700;
        soundEngine.playGroom();
      } else if (pick === 'DRINK') {
        h.action = 'WALKING';
        h.targetU = WATER_BOTTLE_STAND.u;
        h.targetV = WATER_BOTTLE_STAND.v;
        pendingActionRef.current = 'AUTO_DRINK';
      } else if (pick === 'SNIFF') {
        h.action = 'WALKING';
        h.targetU = FOOD_BOWL_STAND.u;
        h.targetV = FOOD_BOWL_STAND.v;
        pendingActionRef.current = 'AUTO_SNIFF';
      } else if (pick === 'WINDOW') {
        h.action = 'WALKING';
        h.targetU = WINDOW_GAZE_SPOT.u;
        h.targetV = WINDOW_GAZE_SPOT.v;
        pendingActionRef.current = 'AUTO_WINDOW';
      } else if (pick === 'WHEEL') {
        h.action = 'WALKING';
        h.targetU = WHEEL_SPOT.u;
        h.targetV = WHEEL_SPOT.v;
        pendingActionRef.current = 'AUTO_WHEEL';
      } else if (pick === 'NAP') {
        h.action = 'WALKING';
        h.targetU = HOUSE_NAP_SPOT.u;
        h.targetV = HOUSE_NAP_SPOT.v;
        pendingActionRef.current = 'AUTO_NAP';
      } else if (pick === 'SANDBATH') {
        h.action = 'WALKING';
        h.targetU = SAND_BATH_SPOT.u;
        h.targetV = SAND_BATH_SPOT.v;
        pendingActionRef.current = 'AUTO_SANDBATH';
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - prevTime) / 1000);
      prevTime = now;

      const cur = stateRef.current;
      const h = hamsterRef.current;
      const isHappy =
        cur.hunger >= 60 && cur.thirst >= 60 && cur.cleanliness >= 60;
      const isNeglected =
        cur.hunger < 30 || cur.thirst < 30 || cur.cleanliness <= 40;

      if (now >= h.nextBlinkAt) {
        h.blinkUntil = now + 130;
        h.nextBlinkAt = now + 2600 + Math.random() * 2800;
      }

      const stiffness = 140;
      const damping = 11;
      const force = (1 - h.squashY) * stiffness;
      h.squashVel += force * dt;
      h.squashVel *= Math.exp(-damping * dt);
      h.squashY += h.squashVel * dt;

      if (
        cur.adopted &&
        isHappy &&
        h.action !== 'NAPPING' &&
        now - h.lastHappyParticleAt > 2600
      ) {
        h.lastHappyParticleAt = now;
        const kind = Math.random() < 0.5 ? 'FLOWER' : 'HEART';
        pushFeedback(
          kind,
          '',
          '#FF8FA3',
          h.u + (Math.random() - 0.5) * 0.7,
          h.v + (Math.random() - 0.5) * 0.7,
          17
        );
      }

      // Autonomous routine particles (notes, Zzz, sand puffs)
      if (cur.adopted && now - h.lastRoutineParticleAt > 850) {
        if (h.action === 'GROOMING') {
          h.lastRoutineParticleAt = now;
          pushFeedback('NOTE', '', '#FF8A8A', h.u + 0.3, h.v - 0.2, 18);
        } else if (h.action === 'NAPPING' || h.action === 'BURROW_NAP') {
          h.lastRoutineParticleAt = now;
          pushFeedback(
            'ZZZ',
            Math.random() < 0.5 ? 'Z' : 'z',
            '#FFF5D6',
            h.u + (h.action === 'BURROW_NAP' ? 0.25 : 0),
            h.v,
            17
          );
        } else if (h.action === 'SAND_BATHING') {
          h.lastRoutineParticleAt = now - 250;
          pushFeedback(
            'SAND',
            '',
            '#FFF8E4',
            h.u + (Math.random() - 0.5) * 0.6,
            h.v + (Math.random() - 0.5) * 0.6,
            10
          );
        }
      }

      // 60s Strawberry Sweet Buff overhead hearts & musical notes
      if (
        cur.adopted &&
        cur.sweetBuffRemainingSec > 0 &&
        h.action !== 'NAPPING' &&
        h.action !== 'BURROW_NAP' &&
        now - lastSweetBuffParticleAtRef.current > 700
      ) {
        lastSweetBuffParticleAtRef.current = now;
        const kind = Math.random() < 0.5 ? 'HEART' : 'NOTE';
        pushFeedback(
          kind,
          '',
          kind === 'HEART' ? '#FF7A9E' : '#FF9BB8',
          h.u + (Math.random() - 0.5) * 0.8,
          h.v + (Math.random() - 0.5) * 0.8,
          19
        );
      }

      // Tier 4 celebration rainbow stars overhead for 3 seconds
      if (
        cur.adopted &&
        h.rainbowStarsUntil &&
        now < h.rainbowStarsUntil &&
        now - lastRainbowStarAtRef.current > 160
      ) {
        lastRainbowStarAtRef.current = now;
        pushFeedback(
          'RAINBOW_STAR',
          '',
          '#FFE66D',
          h.u + (Math.random() - 0.5) * 1.1,
          h.v + (Math.random() - 0.5) * 1.1,
          21
        );
      }

      if (h.action === 'WHEEL') {
        if (wheelPhaseRef.current === 'RUNNING') {
          const remaining = Math.max(0, wheelEndAtRef.current - now);
          if (remaining <= 0) {
            wheelPhaseRef.current = 'RESULT';
            setWheelPhase('RESULT');
            setWheelRemainingMs(0);
            h.wheelPaused = true;
            const res = evaluateWheelRushResult(
              wheelTapCountRef.current,
              cur.sweetBuffRemainingSec > 0
            );
            setWheelResult(res);
            soundEngine.playWheelTierFanfare(res.tier);
          } else if (now - lastCountdownSyncAtRef.current >= 50) {
            lastCountdownSyncAtRef.current = now;
            setWheelRemainingMs(remaining);
          }
        }

        if (!h.wheelPaused) {
          const taps = h.wheelTapCount ?? 0;
          h.wheelTapImpulse = Math.max(0, (h.wheelTapImpulse ?? 0) - dt * 18);
          const angularVel = 11.5 + Math.min(taps, 60) * 0.75 + (h.wheelTapImpulse ?? 0);
          const legVel = 26 + Math.min(taps, 60) * 1.5 + (h.wheelTapImpulse ?? 0) * 1.8;
          h.wheelAngle += dt * angularVel;
          h.walkFrame += dt * legVel;
          const tickInterval = taps > 0 ? Math.max(95, 190 - taps * 2) : 190;
          if (now - lastWheelTick > tickInterval) {
            lastWheelTick = now;
            soundEngine.playWheelTick();
          }
        }

        if (wheelPhaseRef.current === 'IDLE' && now >= h.actionUntil) {
          h.action = 'IDLE';
          h.u = 2.8;
          h.v = 3.2;
          h.targetU = 2.8;
          h.targetV = 3.2;
          h.squashY = 0.8;
          h.squashVel = 1.6;
          h.wheelPaused = false;
          h.wheelTapCount = 0;
          h.wheelTapImpulse = 0;
          h.nextIdleDecisionAt = now + 2200;
          h.nextRoutineAt = now + 8000 + Math.random() * 7000;
        }
      } else if (
        h.action === 'EATING' ||
        h.action === 'DRINKING' ||
        h.action === 'PETTED' ||
        h.action === 'GROOMING' ||
        h.action === 'SNIFFING' ||
        h.action === 'NAPPING' ||
        h.action === 'WINDOW_GAZING' ||
        h.action === 'SAND_BATHING' ||
        h.action === 'BURROW_NAP' ||
        h.action === 'SURPRISED_ROLL'
      ) {
        if (
          h.action === 'EATING' &&
          now - (h.eatStartedAt ?? now) >= 1950 &&
          pendingMealFinishRef.current &&
          !pendingMealFinishRef.current.triggered
        ) {
          const reward = pendingMealFinishRef.current;
          reward.triggered = true;
          soundEngine.playSnackFinish(reward.kind);
          pushFeedback('TEXT', reward.text, reward.color, h.u, h.v, 24);
          if (reward.extraText) {
            pushFeedback(
              'TEXT',
              reward.extraText.text,
              reward.extraText.color,
              h.u,
              h.v,
              24
            );
          }
          if (reward.bonusCoins && reward.bonusCoins > 0) {
            pushFeedback(
              'COIN',
              `+${reward.bonusCoins}`,
              '#FFD447',
              h.u,
              h.v,
              24
            );
          }
          if (reward.kind === 'BUFF') {
            pushFeedback('HEART', '', '#FF6B8B', h.u - 0.35, h.v, 20);
            pushFeedback('NOTE', '', '#FF9BB8', h.u + 0.35, h.v, 21);
          }
          if (reward.coinsDeltaText || reward.hungerDeltaText) {
            setStatusFloatDeltas({
              id: `snack-${Date.now()}`,
              coinsText: reward.coinsDeltaText,
              hungerText: reward.hungerDeltaText,
            });
            if (statusFloatTimerRef.current) {
              window.clearTimeout(statusFloatTimerRef.current);
            }
            statusFloatTimerRef.current = window.setTimeout(() => {
              setStatusFloatDeltas(null);
            }, 1800);
          }
        }

        if (now >= h.actionUntil) {
          if (h.action === 'SAND_BATHING') {
            h.u = 6.4;
            h.v = 2.8;
            h.targetU = 6.4;
            h.targetV = 2.8;
            h.squashY = 0.84;
            h.squashVel = 1.5;
          } else if (h.action === 'SURPRISED_ROLL') {
            h.squashY = 0.78;
            h.squashVel = 1.8;
          } else if (h.action === 'EATING') {
            pendingMealFinishRef.current = null;
          }
          h.action = 'IDLE';
          h.nextIdleDecisionAt = now + 2000;
          h.nextRoutineAt = now + 8000 + Math.random() * 7000;
        }
      } else {
        const dx = h.targetU - h.u;
        const dy = h.targetV - h.v;
        const dist = Math.hypot(dx, dy);

        if (dist > 0.08) {
          h.action = 'WALKING';
          const isPlayerUrgent =
            pendingActionRef.current === 'EAT' ||
            pendingActionRef.current === 'DRINK' ||
            pendingActionRef.current === 'WHEEL_PLAYER';
          const baseSpeed = isPlayerUrgent ? 3.8 : isNeglected ? 0.9 : 1.75;
          const step = Math.min(dist, baseSpeed * dt);
          h.u += (dx / dist) * step;
          h.v += (dy / dist) * step;
          h.walkFrame += dt * (isNeglected ? 7 : 13);
          const screenDeltaX = (dx - dy) * 8;
          if (Math.abs(screenDeltaX) > 0.05) {
            h.facing = screenDeltaX >= 0 ? 1 : -1;
          }
        } else {
          h.u = h.targetU;
          h.v = h.targetV;

          const pending = pendingActionRef.current;
          pendingActionRef.current = 'NONE';

          if (pending === 'EAT') {
            h.action = 'EATING';
            h.eatStartedAt = now;
            h.actionUntil = now + 2750;
            h.facing = 1;
            h.squashY = 0.84;
            h.squashVel = 1.4;
          } else if (pending === 'DRINK' || pending === 'AUTO_DRINK') {
            h.action = 'DRINKING';
            h.actionUntil = now + (pending === 'AUTO_DRINK' ? 2000 : 2500);
            h.facing = -1;
            h.squashY = 1.1;
            h.squashVel = -0.8;
          } else if (pending === 'AUTO_SNIFF') {
            h.action = 'SNIFFING';
            h.actionUntil = now + 2400;
            h.facing = 1;
            soundEngine.playSniff();
          } else if (pending === 'AUTO_WHEEL') {
            h.action = 'WHEEL';
            h.actionUntil = now + 3000;
          } else if (pending === 'AUTO_NAP') {
            h.action = 'NAPPING';
            h.actionUntil = now + 4400;
            h.facing = 1;
            h.lastRoutineParticleAt = now - 500;
          } else if (pending === 'AUTO_WINDOW') {
            h.action = 'WINDOW_GAZING';
            h.actionUntil = now + 3800;
            h.facing = -1;
          } else if (pending === 'AUTO_SANDBATH') {
            h.action = 'SAND_BATHING';
            h.actionUntil = now + 3600;
            h.squashY = 0.82;
            h.squashVel = 1.6;
            soundEngine.playSandBath();
          } else if (pending === 'AUTO_BURROW') {
            h.action = 'BURROW_NAP';
            h.actionUntil = now + 10000;
            h.lastRoutineParticleAt = now - 600;
            // Reset idle threshold so it won't immediately burrow twice in a row
            lastPlayerInteractionAtRef.current = now;
            nextBurrowIdleThresholdRef.current = 15000 + Math.random() * 5000;
          } else {
            h.action = 'IDLE';
            // Check Bedding Nap "Butt-Out" Easter Egg (hunger>=50, thirst>=50, 15~20s no player action)
            if (
              cur.adopted &&
              cur.hunger >= 50 &&
              cur.thirst >= 50 &&
              now - lastPlayerInteractionAtRef.current >= nextBurrowIdleThresholdRef.current
            ) {
              h.action = 'WALKING';
              h.targetU = BURROW_NAP_SPOT.u;
              h.targetV = BURROW_NAP_SPOT.v;
              pendingActionRef.current = 'AUTO_BURROW';
              lastPlayerInteractionAtRef.current = now;
              nextBurrowIdleThresholdRef.current = 15000 + Math.random() * 5000;
            } else if (cur.adopted && now >= h.nextRoutineAt) {
              triggerAutonomousRoutine(now, cur, h);
            } else if (now >= h.nextIdleDecisionAt) {
              if (Math.random() < 0.6) {
                const nextSpot = randomWalkableSpot();
                h.targetU = nextSpot.u;
                h.targetV = nextSpot.v;
                h.squashY = 0.88;
                h.squashVel = 1.1;
              }
              h.nextIdleDecisionAt =
                now + (isNeglected ? 4500 : 2600) + Math.random() * 2400;
            }
          }
        }
      }

      if (h.action !== lastDisplayedActionRef.current) {
        lastDisplayedActionRef.current = h.action;
        setRoutineLabel(getRoutineStatusText(h.action));
      }

      feedbacksRef.current = feedbacksRef.current.filter(
        (fb) => now - fb.createdAt < 1400
      );

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          renderMansionScene(ctx, {
            breed: cur.breed,
            weight: cur.weight,
            hunger: cur.hunger,
            thirst: cur.thirst,
            cleanliness: cur.cleanliness,
            equipped: cur.equipped,
            litter: cur.litter,
            hamster: h,
            feedbacks: feedbacksRef.current,
            hoveredLitterId: hoverRef.current.litterId,
            hoveredHamster: hoverRef.current.hamster,
            now,
            sweetBuffActive: cur.sweetBuffRemainingSec > 0,
          });
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [pushFeedback]);

  const markPlayerInteracted = useCallback(() => {
    lastPlayerInteractionAtRef.current = performance.now();
    nextBurrowIdleThresholdRef.current = 15000 + Math.random() * 5000;
  }, []);

  const handleFeed = () => {
    markPlayerInteracted();
    if (isWheelRunning) {
      showToastMessage('小仓鼠正在跑轮上狂奔呢，等它跑完再喂吧~');
      return;
    }
    soundEngine.playClick();
    setShowSnackTray((prev) => !prev);
  };

  const handleSelectSnack = (snack: SnackItemConfig) => {
    markPlayerInteracted();
    if (isWheelRunning) {
      showToastMessage('小仓鼠正在跑轮上狂奔呢，等它跑完再喂吧~');
      return;
    }
    if (hamsterRef.current.action === 'EATING') {
      soundEngine.playWarning();
      showToastMessage(`${gameState.name}正在香喷喷地吃零食呢，等它吃完再喂吧~`);
      return;
    }
    if (gameState.coins < snack.price) {
      soundEngine.playWarning();
      showToastMessage(`金币不足！${snack.name}需要 ${snack.price} 金币~`);
      return;
    }
    if (snack.id === 'SUNFLOWER_SEED' && gameState.hunger >= 100) {
      soundEngine.playWarning();
      showToastMessage(`${gameState.name}已经吃饱啦，先消化一下吧~`);
      return;
    }

    const chickenBonus =
      snack.bonusCoinsMax > 0
        ? snack.bonusCoinsMin +
          Math.floor(
            Math.random() * (snack.bonusCoinsMax - snack.bonusCoinsMin + 1)
          )
        : 0;

    setShowSnackTray(false);
    soundEngine.playEat();

    setGameState((prev) => {
      if (prev.coins < snack.price) return prev;
      const nextHunger = clamp(prev.hunger + snack.hungerGain, 0, 100);
      const nextWeight = clamp(
        prev.weight + snack.weightGain,
        MIN_WEIGHT,
        MAX_WEIGHT
      );
      let next: HamsterSaveState = {
        ...prev,
        hunger: nextHunger,
        weight: nextWeight,
        coins: prev.coins - snack.price + chickenBonus,
        sweetBuffRemainingSec:
          snack.sweetBuffSec > 0
            ? snack.sweetBuffSec
            : prev.sweetBuffRemainingSec,
      };
      next = applyWeightMilestoneDiary(next, nextWeight, showDiaryRef.current);
      if (snack.diaryText) {
        next = appendDiaryToState(
          next,
          'SNACK',
          showDiaryRef.current,
          snack.diaryText
        );
      } else if (
        nextHunger >= 90 &&
        (prev.hunger < 90 || prev.diary[0]?.eventType !== 'FULL_MEAL')
      ) {
        next = appendDiaryToState(next, 'FULL_MEAL', showDiaryRef.current);
      }
      return next;
    });

    if (snack.id === 'CHEESE') {
      pendingMealFinishRef.current = {
        text: '饱食+25',
        color: '#f2aa41',
        extraText: { text: '体重+5g', color: '#f2aa41' },
        hungerDeltaText: '+25',
        kind: 'NORMAL',
        triggered: false,
      };
      showToastMessage(`投喂香甜小奶酪！${gameState.name}幸福地鼓起腮帮子~`);
    } else if (snack.id === 'STRAWBERRY') {
      pendingMealFinishRef.current = {
        text: '心情拉满 100',
        color: '#C93B6B',
        extraText: { text: '甜度爆表 60s！', color: '#C93B6B' },
        kind: 'BUFF',
        triggered: false,
      };
      showToastMessage(
        `投喂冻干草莓干！60秒甜度爆表 Buff 启动，跑轮金币 +50%！`
      );
    } else if (snack.id === 'CHICKEN') {
      pendingMealFinishRef.current = {
        text: '饱食+30',
        color: '#f2aa41',
        coinsDeltaText: `+${chickenBonus}`,
        hungerDeltaText: '+30',
        bonusCoins: chickenBonus,
        kind: 'JACKPOT',
        triggered: false,
      };
      showToastMessage(
        `投喂顶级鸡肉冻干！${gameState.name}开心得掉出私房压岁金币 +${chickenBonus} 枚！`
      );
    } else {
      pendingMealFinishRef.current = {
        text: '饱食+20',
        color: '#f2aa41',
        extraText: { text: '体重+1g', color: '#f2aa41' },
        hungerDeltaText: '+20',
        kind: 'NORMAL',
        triggered: false,
      };
    }

    const h = hamsterRef.current;
    if (h.action === 'SAND_BATHING') {
      h.u = 6.4;
      h.v = 2.8;
    }
    h.eatingSnack = snack.id;
    h.action = 'WALKING';
    h.targetU = FOOD_BOWL_STAND.u;
    h.targetV = FOOD_BOWL_STAND.v;
    pendingActionRef.current = 'EAT';
    h.nextRoutineAt = performance.now() + 9000 + Math.random() * 6000;
    h.squashY = 0.82;
    h.squashVel = 1.8;

    pushFeedback(
      'HEART',
      '',
      '#FF6B8B',
      FOOD_BOWL_STAND.u - 0.3,
      FOOD_BOWL_STAND.v,
      18
    );
  };

  const handleWater = () => {
    markPlayerInteracted();
    if (isWheelRunning) {
      showToastMessage('小仓鼠正在跑轮上狂奔呢，等它停下来再喝水吧~');
      return;
    }
    if (gameState.thirst >= 100) {
      soundEngine.playWarning();
      showToastMessage(`${gameState.name}已经喝饱啦，肚肚水润润的~`);
      return;
    }

    soundEngine.playDrink();
    setGameState((prev) => ({
      ...prev,
      thirst: clamp(prev.thirst + 20, 0, 100),
      coins: prev.coins + 5,
    }));

    const h = hamsterRef.current;
    if (h.action === 'SAND_BATHING') {
      h.u = 6.4;
      h.v = 2.8;
    }
    h.action = 'WALKING';
    h.targetU = WATER_BOTTLE_STAND.u;
    h.targetV = WATER_BOTTLE_STAND.v;
    pendingActionRef.current = 'DRINK';
    h.nextRoutineAt = performance.now() + 9000 + Math.random() * 6000;
    h.squashY = 0.85;
    h.squashVel = 1.5;

    pushFeedback(
      'COIN',
      '+5',
      '#FFD447',
      WATER_BOTTLE_STAND.u,
      WATER_BOTTLE_STAND.v,
      24
    );
  };

  const handleWheel = () => {
    markPlayerInteracted();
    if (isWheelRunning || wheelPhaseRef.current !== 'IDLE') {
      showToastMessage(`${gameState.name}正在跑轮狂飙中！`);
      return;
    }

    const now = performance.now();
    soundEngine.playClick();
    setIsWheelRunning(true);
    wheelPhaseRef.current = 'RUNNING';
    setWheelPhase('RUNNING');
    wheelTapCountRef.current = 0;
    setWheelTapCount(0);
    setWheelResult(null);
    setWheelRemainingMs(WHEEL_DURATION_MS);
    wheelEndAtRef.current = now + WHEEL_DURATION_MS;
    lastCountdownSyncAtRef.current = now;

    const h = hamsterRef.current;
    h.u = WHEEL_SPOT.u;
    h.v = WHEEL_SPOT.v;
    h.targetU = WHEEL_SPOT.u;
    h.targetV = WHEEL_SPOT.v;
    pendingActionRef.current = 'NONE';
    h.action = 'WHEEL';
    h.wheelPaused = false;
    h.wheelTapCount = 0;
    h.wheelTapImpulse = 0;
    h.actionUntil = now + WHEEL_DURATION_MS + 60000;
    h.nextRoutineAt = now + WHEEL_DURATION_MS + 9000;
  };

  const handleWheelTap = useCallback(() => {
    if (wheelPhaseRef.current !== 'RUNNING') return;
    markPlayerInteracted();

    wheelTapCountRef.current += 1;
    const nextTaps = wheelTapCountRef.current;
    setWheelTapCount(nextTaps);

    const h = hamsterRef.current;
    h.wheelTapCount = nextTaps;
    h.wheelTapImpulse = Math.min(20, (h.wheelTapImpulse ?? 0) + 4.8);
    h.squashY = 0.85;
    h.squashVel = 1.6;

    soundEngine.playWheelTapBoost(nextTaps);

    const fxKind =
      nextTaps >= 20 || Math.random() < 0.35 ? 'SPARK' : 'SWEAT';
    pushFeedback(
      fxKind,
      '',
      fxKind === 'SPARK' ? '#FFA63D' : '#8CE0FF',
      WHEEL_SPOT.u + (Math.random() - 0.5) * 1.1,
      WHEEL_SPOT.v + (Math.random() - 0.5) * 1.1,
      14 + Math.random() * 8
    );
  }, [markPlayerInteracted, pushFeedback]);

  const handleClaimWheelReward = () => {
    if (!wheelResult) return;
    const res = wheelResult;
    const now = performance.now();

    markPlayerInteracted();
    soundEngine.playCoin();

    setGameState((prev) => {
      let next: HamsterSaveState = {
        ...prev,
        coins: prev.coins + res.coinsGain,
        hunger: clamp(prev.hunger + res.hungerDelta, 0, 100),
        thirst: clamp(prev.thirst + res.thirstDelta, 0, 100),
      };
      if (res.diaryText) {
        next = appendDiaryToState(next, 'WHEEL', showDiaryRef.current, res.diaryText);
      } else {
        next = appendDiaryToState(next, 'WHEEL', showDiaryRef.current);
      }
      return next;
    });

    // Status bar floating delta text animation
    setStatusFloatDeltas({
      id: `delta-${Date.now()}`,
      coinsText: `+${res.coinsGain}`,
      hungerText: res.hungerDelta !== 0 ? `${res.hungerDelta}` : undefined,
      thirstText: res.thirstDelta !== 0 ? `${res.thirstDelta}` : undefined,
    });
    if (statusFloatTimerRef.current) window.clearTimeout(statusFloatTimerRef.current);
    statusFloatTimerRef.current = window.setTimeout(() => {
      setStatusFloatDeltas(null);
    }, 1800);

    const h = hamsterRef.current;
    h.wheelPaused = false;
    h.wheelTapCount = 0;
    h.wheelTapImpulse = 0;
    h.action = 'IDLE';
    h.u = 2.8;
    h.v = 3.2;
    h.targetU = 2.8;
    h.targetV = 3.2;
    h.squashY = 0.78;
    h.squashVel = 1.9;
    h.nextIdleDecisionAt = now + 2400;
    h.nextRoutineAt = now + 9000 + Math.random() * 5000;

    pushFeedback('COIN', `+${res.coinsGain}`, '#FFD447', 2.8, 3.2, 24);
    pushFeedback('SWEAT', '', '#8CE0FF', 2.5, 3.1, 18);
    pushFeedback('HEART', '', '#FF8FA3', 3.0, 3.0, 20);

    if (res.rainbowStars) {
      h.rainbowStarsUntil = now + 3200;
      lastRainbowStarAtRef.current = now - 200;
      pushFeedback('RAINBOW_STAR', '', '#FFE66D', 2.8, 3.2, 22);
    }

    wheelPhaseRef.current = 'IDLE';
    setWheelPhase('IDLE');
    setWheelResult(null);
    setIsWheelRunning(false);
    showToastMessage(`${res.title}！获得 +${res.coinsGain} 金币！`);
  };

  const getCanvasCoords = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const px = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const py = ((e.clientY - rect.top) / rect.height) * canvas.height;
    return { px, py };
  };

  const hitTestScene = (px: number, py: number) => {
    const cur = stateRef.current;
    const h = hamsterRef.current;

    const bounds = getHamsterScreenBounds({
      breed: cur.breed,
      weight: cur.weight,
      hunger: cur.hunger,
      thirst: cur.thirst,
      cleanliness: cur.cleanliness,
      equipped: cur.equipped,
      litter: cur.litter,
      hamster: h,
      feedbacks: [],
      hoveredLitterId: null,
      hoveredHamster: false,
      now: performance.now(),
    });

    if (
      px >= bounds.x - 3 &&
      px <= bounds.x + bounds.w + 3 &&
      py >= bounds.y - 3 &&
      py <= bounds.y + bounds.h + 3
    ) {
      return { type: 'HAMSTER' as const };
    }

    for (let i = cur.litter.length - 1; i >= 0; i--) {
      const lit = cur.litter[i];
      const lp = isoToScreen(lit.u, lit.v, 0);
      if (Math.abs(px - lp.x) <= 8 && Math.abs(py - (lp.y - 1)) <= 7) {
        return { type: 'LITTER' as const, item: lit };
      }
    }

    const iso = screenToIsoFloor(px, py);
    if (iso.u >= 1.1 && iso.u <= 8.9 && iso.v >= 1.1 && iso.v <= 8.9) {
      return { type: 'FLOOR' as const, u: iso.u, v: iso.v };
    }

    return { type: 'NONE' as const };
  };

  const handleCanvasMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const coords = getCanvasCoords(e);
    if (!coords) return;
    const hit = hitTestScene(coords.px, coords.py);
    hoverRef.current = {
      hamster: hit.type === 'HAMSTER',
      litterId: hit.type === 'LITTER' ? hit.item.id : null,
    };
    setCursorMode(
      hit.type === 'HAMSTER' || hit.type === 'LITTER' ? 'pointer' : 'default'
    );
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    markPlayerInteracted();
    const coords = getCanvasCoords(e);
    if (!coords) return;
    const hit = hitTestScene(coords.px, coords.py);

    if (hit.type === 'HAMSTER') {
      const h = hamsterRef.current;
      const now = performance.now();

      // Special Easter Egg: Poking the exposed sleeping butt in BURROW_NAP!
      if (h.action === 'BURROW_NAP') {
        h.action = 'SURPRISED_ROLL';
        h.actionUntil = now + 1150;
        h.squashY = 1.18;
        h.squashVel = -1.5;
        h.nextRoutineAt = now + 9000;

        soundEngine.playStartledBoing();
        pushFeedback('EXCLAMATION', '!', '#FF5C5C', h.u, h.v, 22);
        pushFeedback('COIN', '+3', '#FFD447', h.u + 0.4, h.v, 28);

        setGameState((prev) => {
          const next = {
            ...prev,
            coins: prev.coins + 3,
          };
          return appendDiaryToState(next, 'POKE_BUTT', showDiaryRef.current);
        });
        showToastMessage(`呀！戳到${gameState.name}的小屁屁啦，吓得滚成球！赔偿 +3 金币~`);
        return;
      }

      h.squashY = 0.72;
      h.squashVel = 2.4;
      if (h.action !== 'WHEEL' && h.action !== 'SAND_BATHING' && h.action !== 'SURPRISED_ROLL') {
        h.action = 'PETTED';
        h.actionUntil = now + 1300;
      }
      soundEngine.playPet();
      pushFeedback('HEART', '', '#FF6B8B', h.u, h.v, 18);

      petCountRef.current += 1;
      const shouldWritePetDiary = petCountRef.current % 3 === 0;

      if (now - lastPetRewardAtRef.current >= PET_COOLDOWN_MS) {
        lastPetRewardAtRef.current = now;
        setGameState((prev) => {
          const next = {
            ...prev,
            coins: prev.coins + 2,
          };
          return shouldWritePetDiary
            ? appendDiaryToState(next, 'PET', showDiaryRef.current)
            : next;
        });
        pushFeedback('COIN', '+2', '#FFD447', h.u + 0.4, h.v, 24);
      } else {
        if (shouldWritePetDiary) {
          setGameState((prev) => appendDiaryToState(prev, 'PET', showDiaryRef.current));
        }
        const remainSec = Math.ceil(
          (PET_COOLDOWN_MS - (now - lastPetRewardAtRef.current)) / 1000
        );
        showToastMessage(`软乎乎地捏了捏${gameState.name}（${remainSec}秒后再摸得金币）`);
      }
      return;
    }

    if (hit.type === 'LITTER') {
      const targetId = hit.item.id;
      soundEngine.playClean();
      setGameState((prev) => {
        if (!prev.litter.some((l) => l.id === targetId)) return prev;
        const next: HamsterSaveState = {
          ...prev,
          litter: prev.litter.filter((l) => l.id !== targetId),
          cleanliness: clamp(prev.cleanliness + 20, 0, 100),
          coins: prev.coins + 10,
        };
        return prev.diary[0]?.eventType !== 'CLEAN'
          ? appendDiaryToState(next, 'CLEAN', showDiaryRef.current)
          : next;
      });
      pushFeedback('COIN', '+10', '#FFD447', hit.item.u, hit.item.v, 14);
      pushFeedback('FLOWER', '', '#88D498', hit.item.u, hit.item.v, 10);
      hoverRef.current.litterId = null;
      return;
    }

    if (hit.type === 'FLOOR' && !isWheelRunning) {
      const h = hamsterRef.current;
      if (h.action === 'IDLE' || h.action === 'WALKING') {
        h.targetU = clamp(hit.u, 1.5, 8.5);
        h.targetV = clamp(hit.v, 1.5, 8.5);
      }
    }
  };

  const handleAdoptFresh = (breed: HamsterBreedId, name: string) => {
    if (wheelEndTimerRef.current) {
      window.clearTimeout(wheelEndTimerRef.current);
    }
    wheelPhaseRef.current = 'IDLE';
    setWheelPhase('IDLE');
    setWheelResult(null);
    setIsWheelRunning(false);
    setGameState((prev) => ({
      ...INITIAL_GAME_STATE,
      adopted: true,
      breed,
      name,
      coins: prev.adopted ? prev.coins : 0,
      ownedWallpapers: prev.ownedWallpapers,
      ownedBeddings: prev.ownedBeddings,
      ownedBottles: prev.ownedBottles,
      ownedToys: prev.ownedToys,
      equipped: prev.equipped,
    }));
    setShowAdoption(false);
    const h = hamsterRef.current;
    h.action = 'IDLE';
    h.wheelPaused = false;
    h.wheelTapCount = 0;
    h.wheelTapImpulse = 0;
    h.squashY = 0.76;
    h.squashVel = 2.0;
    h.nextRoutineAt = performance.now() + 8000;
    showToastMessage(`欢迎「${name}」入住生态豪宅！`);
  };

  const handleSwitchBreedOrName = (breed: HamsterBreedId, name: string) => {
    setGameState((prev) => ({
      ...prev,
      adopted: true,
      breed,
      name,
    }));
    setShowAdoption(false);
    hamsterRef.current.squashY = 0.78;
    hamsterRef.current.squashVel = 2.0;
    showToastMessage(`已更新为 ${BREED_PALETTES[breed].name}「${name}」`);
  };

  const handleBuyAndEquip = (item: ShopItem) => {
    setGameState((prev) => {
      if (prev.coins < item.price) return prev;
      const next: HamsterSaveState = {
        ...prev,
        coins: prev.coins - item.price,
        equipped: {
          ...prev.equipped,
          placedToys: [...prev.equipped.placedToys],
        },
      };

      if (item.category === 'wallpaper') {
        const id = item.id as WallpaperId;
        if (!next.ownedWallpapers.includes(id)) {
          next.ownedWallpapers = [...next.ownedWallpapers, id];
        }
        next.equipped.wallpaper = id;
      } else if (item.category === 'bedding') {
        const id = item.id as BeddingId;
        if (!next.ownedBeddings.includes(id)) {
          next.ownedBeddings = [...next.ownedBeddings, id];
        }
        next.equipped.bedding = id;
      } else if (item.category === 'bottle') {
        const id = item.id as BottleId;
        if (!next.ownedBottles.includes(id)) {
          next.ownedBottles = [...next.ownedBottles, id];
        }
        next.equipped.bottle = id;
      } else {
        const id = item.id as FloorToyId;
        if (!next.ownedToys.includes(id)) {
          next.ownedToys = [...next.ownedToys, id];
        }
        if (!next.equipped.placedToys.includes(id)) {
          next.equipped.placedToys.push(id);
        }
      }
      return next;
    });
    showToastMessage(`已购买并摆上「${item.name}」！`);
  };

  const handleEquipOrToggle = (item: ShopItem) => {
    let feedbackMsg = `已切换「${item.name}」`;
    setGameState((prev) => {
      const equipped: HamsterSaveState['equipped'] = {
        ...prev.equipped,
        placedToys: [...prev.equipped.placedToys],
      };

      if (item.category === 'wallpaper') {
        equipped.wallpaper = item.id as WallpaperId;
      } else if (item.category === 'bedding') {
        equipped.bedding = item.id as BeddingId;
      } else if (item.category === 'bottle') {
        equipped.bottle = item.id as BottleId;
      } else {
        const id = item.id as FloorToyId;
        if (equipped.placedToys.includes(id)) {
          equipped.placedToys = equipped.placedToys.filter((t) => t !== id);
          feedbackMsg = `已收起「${item.name}」`;
        } else {
          equipped.placedToys.push(id);
          feedbackMsg = `已在豪宅摆出「${item.name}」！`;
        }
      }
      return { ...prev, equipped };
    });
    showToastMessage(feedbackMsg);
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundEngine.setMuted(next);
    if (!next) soundEngine.playClick();
  };

  const sweetBuffActive = gameState.sweetBuffRemainingSec > 0;
  const isHappy =
    sweetBuffActive ||
    (gameState.hunger >= 60 &&
      gameState.thirst >= 60 &&
      gameState.cleanliness >= 60);
  const isNeglected =
    !sweetBuffActive &&
    (gameState.hunger < 30 ||
      gameState.thirst < 30 ||
      gameState.cleanliness <= 40);

  const moodLabel = sweetBuffActive
    ? '甜度爆表 · 心情100'
    : isNeglected
    ? '委屈需要照顾'
    : isHappy
    ? '健康开心期'
    : '悠闲日常中';
  const moodColor = sweetBuffActive
    ? 'text-[#D64B75]'
    : isNeglected
    ? 'text-[#B53D2E]'
    : isHappy
    ? 'text-[#4D7720]'
    : 'text-[#7A5438]';

  const breedInfo = BREED_PALETTES[gameState.breed];
  const bodyStage =
    gameState.weight >= 100
      ? '圆滚滚年糕饼'
      : gameState.weight >= 60
      ? '软糯大汤圆'
      : gameState.weight >= 35
      ? '小饭团身材'
      : '苗条小瘦子';

  const handleSnapPhoto = () => {
    markPlayerInteracted();
    const canvas = canvasRef.current;
    if (!canvas) return;

    soundEngine.playShutter();
    setCameraFlash(true);
    window.setTimeout(() => setCameraFlash(false), 290);

    const sourceCanvasDataUrl = canvas.toDataURL('image/png');
    const nowDate = new Date();
    const yyyy = nowDate.getFullYear();
    const mm = String(nowDate.getMonth() + 1).padStart(2, '0');
    const dd = String(nowDate.getDate()).padStart(2, '0');

    const draft: PolaroidDraft = {
      sourceCanvasDataUrl,
      hamsterName: gameState.name,
      weight: gameState.weight,
      bodyStage,
      dateStr: `${yyyy}.${mm}.${dd}`,
      digitalDateStr: `'${String(yyyy).slice(-2)} ${mm} ${dd}`,
      stampText: getActionPolaroidStamp(hamsterRef.current.action),
    };

    window.setTimeout(() => {
      setPolaroidDraft(draft);
    }, 110);
  };

  const handleSaveToAlbum = (
    thumbDataUrl: string,
    filter: PolaroidFilterId
  ) => {
    if (!polaroidDraft) return;
    const newPhoto: AlbumPhoto = {
      id: `photo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      thumbDataUrl,
      filter,
      hamsterName: polaroidDraft.hamsterName,
      weight: polaroidDraft.weight,
      bodyStage: polaroidDraft.bodyStage,
      dateStr: polaroidDraft.dateStr,
      stampText: polaroidDraft.stampText,
      createdAt: Date.now(),
    };

    setAlbumPhotos((prev) => {
      const wasFull = prev.length >= MAX_ALBUM_PHOTOS;
      const next = [newPhoto, ...prev].slice(0, MAX_ALBUM_PHOTOS);
      const ok = saveAlbumPhotos(next);
      if (!ok) {
        showToastMessage('存储空间略紧张，已自动保留最新照片！');
      } else if (wasFull) {
        showToastMessage('已收入相册！（相册已满12张，自动替换最早的一张）');
      } else {
        showToastMessage('已将拍立得收入软木板相册！');
      }
      return next;
    });
  };

  const handleDeleteAlbumPhoto = (id: string) => {
    setAlbumPhotos((prev) => {
      const next = prev.filter((p) => p.id !== id);
      saveAlbumPhotos(next);
      return next;
    });
    showToastMessage('已从相册取下该拍立得照片');
  };

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden flex flex-col bg-[#F4EAD8] text-[#4D3322]">
      {/* Top Pixel Biscuit Header Bar */}
      <header className="w-full px-2 sm:px-6 pt-2 sm:pt-3 pb-1">
        <div className="pixel-biscuit-panel w-full max-w-5xl mx-auto px-2 py-1.5 sm:py-1 flex flex-wrap items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <h1 className="font-pixel-display text-base sm:text-xl font-bold text-[#4D3322] whitespace-nowrap">
              仓鼠豪宅养成模拟器
            </h1>
            {gameState.adopted && (
              <div className="hidden lg:flex items-center gap-2 text-xs text-[#6E4F39] whitespace-nowrap">
                <span className="font-bold text-[#4D3322]">{gameState.name}</span>
                <span aria-hidden="true">·</span>
                <span>{breedInfo.name}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{gameState.weight}g</span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 w-full sm:w-auto sm:shrink-0 min-w-0">
            <div
              className="pixel-biscuit-inset relative flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-2 py-0.5 text-xs sm:text-sm font-bold text-[#5E3A1B] tabular-nums whitespace-nowrap"
              title="当前金币"
            >
              <PixelCoinIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>{gameState.coins}</span>
              {statusFloatDeltas?.coinsText && (
                <span
                  key={statusFloatDeltas.id}
                  className="animate-status-float pointer-events-none absolute -top-4 left-1/2 -translate-x-1/2 z-30 text-sm font-bold text-[#D97A14]"
                >
                  {statusFloatDeltas.coinsText}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? '开启音效' : '关闭音效'}
              title={muted ? '开启音效' : '关闭音效'}
              className="flex items-center gap-1 sm:gap-1.5 px-1 sm:px-1.5 py-0.5 sm:py-1 cursor-pointer group"
            >
              <PixelSpeakerIcon muted={muted} className="w-4 h-4 sm:w-5 sm:h-5" />
              <span
                className="relative inline-flex items-center w-11 h-6 border-2 border-[#6D4E3B] p-[2px] transition-colors"
                style={{
                  backgroundColor: muted ? '#867063' : '#A5C75B',
                  boxShadow: 'inset 0 2px 0 rgba(0,0,0,0.16)',
                }}
              >
                <span
                  className={`block w-4 h-4 border-2 border-[#6D4E3B] bg-[#F5DFC2] transition-transform duration-100 ${
                    muted ? 'translate-x-0' : 'translate-x-5'
                  }`}
                  style={{
                    boxShadow: 'inset 0 2px 0 #FFF4E2, inset 0 -2px 0 #CFA476',
                  }}
                />
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                markPlayerInteracted();
                soundEngine.playClick();
                setShowDiary(true);
                setGameState((prev) =>
                  prev.hasUnreadDiary ? { ...prev, hasUnreadDiary: false } : prev
                );
              }}
              aria-label="打开仓鼠秘密日记本"
              title="仓鼠秘密日记本"
              className="pixel-biscuit-btn relative flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-2 py-0.5 text-[11px] sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <PixelDiaryIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>日记本</span>
              {gameState.hasUnreadDiary && (
                <span
                  aria-label="有未读日记"
                  className="absolute -top-2 -right-2 w-2.5 h-2.5 bg-[#E54848] border border-[#5E3A24] animate-bounce"
                />
              )}
            </button>

            <button
              type="button"
              onClick={handleSnapPhoto}
              aria-label="拍立得抓拍当前小屋"
              title="拍立得抓拍"
              className="pixel-biscuit-btn flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-2 py-0.5 text-[11px] sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <PixelCameraIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>拍照</span>
            </button>

            <button
              type="button"
              onClick={() => {
                markPlayerInteracted();
                soundEngine.playClick();
                setShowAlbum(true);
              }}
              aria-label="打开软木板相册"
              title="软木板照片墙相册"
              className="pixel-biscuit-btn relative flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-2 py-0.5 text-[11px] sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <PixelAlbumIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>相册</span>
              {albumPhotos.length > 0 && (
                <span className="text-[10px] font-bold text-[#7A4A17] tabular-nums">
                  {albumPhotos.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                markPlayerInteracted();
                soundEngine.playClick();
                setShowShop(true);
              }}
              className="pixel-biscuit-btn-green flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-0.5 text-[11px] sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <PixelStoreIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>装扮商店</span>
            </button>

            <button
              type="button"
              onClick={() => {
                markPlayerInteracted();
                soundEngine.playClick();
                setShowAdoption(true);
              }}
              className="pixel-biscuit-btn-brown flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-0.5 text-[11px] sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <PixelHamsterIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>重新领养/切换品种</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Game Viewport */}
      <main className="flex-1 flex flex-col items-center justify-center px-2 sm:px-4 py-2 sm:py-3 max-w-4xl w-full mx-auto">
        {/* Status Biscuit Panel */}
        <section
          aria-label="仓鼠状态数值"
          className="pixel-biscuit-panel w-full px-2 py-1.5 mb-2.5 sm:mb-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-x-3 sm:gap-x-6 gap-y-1 mb-2 text-xs sm:text-sm">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 min-w-0">
              <span className="font-bold text-[#4D3322]">{gameState.name}</span>
              <span className="text-[#8C6A50]" aria-hidden="true">·</span>
              <span className="text-[#6E4F39]">{breedInfo.name}</span>
              <span className="text-[#8C6A50]" aria-hidden="true">·</span>
              <span className={`font-bold ${moodColor}`}>{moodLabel}</span>
              <span className="text-[#8C6A50]" aria-hidden="true">·</span>
              <span className="text-[#6E4F39]">{routineLabel}</span>
              {sweetBuffActive && (
                <span className="px-1.5 py-0 bg-[#FFE4EC] border border-[#D46B88] text-[#B3395B] text-[11px] font-bold tabular-nums">
                  🍓 甜度爆表 {gameState.sweetBuffRemainingSec}s · 跑轮金币+50%
                </span>
              )}
            </div>
            <div className="text-xs sm:text-sm font-bold text-[#5E3F2B] tabular-nums">
              体重 {gameState.weight}g / 130g · {bodyStage}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-2.5">
            <div className="relative min-w-0">
              <PixelMeter
                label="饱食度"
                value={gameState.hunger}
                fillColor="#E9A34B"
                highlightColor="#FAD086"
                alert={gameState.hunger < 30}
              />
              {statusFloatDeltas?.hungerText && (
                <span
                  key={`${statusFloatDeltas.id}-h`}
                  className="animate-status-float pointer-events-none absolute -top-2 right-2 z-30 text-sm font-bold text-[#C84A2E]"
                >
                  饱食 {statusFloatDeltas.hungerText}
                </span>
              )}
            </div>
            <div className="relative min-w-0">
              <PixelMeter
                label="水分值"
                value={gameState.thirst}
                fillColor="#6CBDE6"
                highlightColor="#A8E1FA"
                alert={gameState.thirst < 30}
              />
              {statusFloatDeltas?.thirstText && (
                <span
                  key={`${statusFloatDeltas.id}-t`}
                  className="animate-status-float pointer-events-none absolute -top-2 right-2 z-30 text-sm font-bold text-[#2F6A94]"
                >
                  水分 {statusFloatDeltas.thirstText}
                </span>
              )}
            </div>
            <PixelMeter
              label="豪宅清洁度"
              value={gameState.cleanliness}
              fillColor="#A2C45B"
              highlightColor="#C7E382"
              alert={gameState.cleanliness <= 40}
            />
          </div>
        </section>

        {/* Isometric Pixel Diorama Frame */}
        <div className="relative w-full max-w-[600px] flex flex-col items-center">
          {toast && (
            <div
              role="status"
              className="pixel-biscuit-inset absolute top-3 sm:top-4 left-1/2 -translate-x-1/2 z-20 max-w-[92%] px-2.5 sm:px-3 py-1 text-xs sm:text-sm font-bold text-[#4D3322] text-center whitespace-normal sm:whitespace-nowrap"
            >
              {toast}
            </div>
          )}

          <div className="pixel-biscuit-panel w-full p-0 overflow-hidden flex items-center justify-center">
            <div className="relative w-full aspect-[240/220] bg-[#F6EDE0] overflow-hidden">
              <canvas
                ref={canvasRef}
                width={CANVAS_W}
                height={CANVAS_H}
                onMouseMove={handleCanvasMove}
                onMouseLeave={() => {
                  hoverRef.current = { litterId: null, hamster: false };
                  setCursorMode('default');
                }}
                onClick={handleCanvasClick}
                style={{ cursor: cursorMode }}
                className="pixelated-canvas w-full max-w-full h-auto sm:h-full block touch-manipulation"
                aria-label="2.5D像素仓鼠豪宅画面，点击仓鼠可以摸摸，点击垃圾可以清理"
              />
              {/* Crisp HD HTML/CSS Floating Text Overlay (zero low-res fillText blur/ghosting) */}
              <div
                className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
                aria-hidden="true"
              >
                {hdFloats.map((item) => (
                  <div
                    key={item.id}
                    className="hd-floating-text absolute font-bold leading-none whitespace-nowrap select-none text-[13px] sm:text-[14px]"
                    style={{
                      left: `${item.xPct}%`,
                      top: `${item.yPct}%`,
                      color: item.color,
                      animationDelay: `${item.delayMs}ms`,
                    }}
                  >
                    {item.kind === 'COIN' ? (
                      <span className="inline-flex items-center gap-1">
                        <PixelCoinIcon className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                        <span>{item.text}</span>
                      </span>
                    ) : (
                      item.text
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <p className="mt-2 px-1 text-[11px] sm:text-xs text-[#6E4F39] flex items-center justify-center gap-1.5 text-center">
            <PixelSparkleIcon className="w-3.5 h-3.5 shrink-0" />
            <span>
              点击仓鼠可Q弹摸摸（+2金币），点击地板便便/瓜子壳可清理（+10金币）；关闭网页后进度完全冻结
            </span>
          </p>
        </div>

        {/* Bottom 3 Pixel Biscuit Action Buttons */}
        <div className="w-full max-w-[600px] grid grid-cols-3 gap-1.5 sm:gap-4 mt-2.5 sm:mt-3">
          <div ref={snackTrayWrapperRef} className="relative flex flex-col min-w-0">
            <SnackTrayPopover
              isOpen={showSnackTray}
              coins={gameState.coins}
              onSelectSnack={handleSelectSnack}
              onClose={() => setShowSnackTray(false)}
            />
            <button
              type="button"
              onClick={handleFeed}
              className="pixel-biscuit-btn w-full min-w-0 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 py-1.5 px-1 sm:px-2 font-bold cursor-pointer touch-manipulation"
            >
              <PixelSeedIcon className="w-5 h-5 sm:w-7 sm:h-7 shrink-0" />
              <div className="text-center sm:text-left min-w-0">
                <div className="font-pixel-display text-sm sm:text-lg leading-tight text-[#4D3322] whitespace-nowrap">
                  喂食
                </div>
                <div className="text-[10px] sm:text-[11px] font-medium text-[#75533B] whitespace-nowrap">
                  零食自助餐
                </div>
              </div>
            </button>
          </div>

          <button
            type="button"
            onClick={handleWater}
            className="pixel-biscuit-btn-brown min-w-0 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 py-1.5 px-1 sm:px-2 font-bold cursor-pointer touch-manipulation"
          >
            <PixelBottleIcon className="w-5 h-5 sm:w-7 sm:h-7 shrink-0" />
            <div className="text-center sm:text-left min-w-0">
              <div className="font-pixel-display text-sm sm:text-lg leading-tight text-[#3E2312] whitespace-nowrap">
                喂水
              </div>
              <div className="text-[10px] sm:text-[11px] font-medium text-[#5A351D] whitespace-nowrap">
                水分+20 金币+5
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={handleWheel}
            disabled={isWheelRunning}
            className="pixel-biscuit-btn-green min-w-0 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 py-1.5 px-1 sm:px-2 font-bold cursor-pointer touch-manipulation"
          >
            <PixelWheelIcon className="w-5 h-5 sm:w-7 sm:h-7 shrink-0" />
            <div className="text-center sm:text-left min-w-0">
              <div className="font-pixel-display text-sm sm:text-lg leading-tight text-[#314213] whitespace-nowrap">
                {isWheelRunning ? '狂奔中...' : '去跑轮'}
              </div>
              <div className="text-[10px] sm:text-[11px] font-medium text-[#475E1E] whitespace-nowrap">
                狂奔5秒 金币+15
              </div>
            </div>
          </button>
        </div>
      </main>

      {/* Modals */}
      <AdoptionModal
        isOpen={showAdoption}
        isFirstTime={!gameState.adopted}
        currentBreed={gameState.breed}
        currentName={gameState.name}
        onAdoptFresh={handleAdoptFresh}
        onSwitchBreedOrName={handleSwitchBreedOrName}
        onClose={gameState.adopted ? () => setShowAdoption(false) : undefined}
      />

      <ShopModal
        isOpen={showShop}
        coins={gameState.coins}
        ownedWallpapers={gameState.ownedWallpapers}
        ownedBeddings={gameState.ownedBeddings}
        ownedBottles={gameState.ownedBottles}
        ownedToys={gameState.ownedToys}
        equipped={gameState.equipped}
        onBuyAndEquip={handleBuyAndEquip}
        onEquipOrToggle={handleEquipOrToggle}
        onClose={() => setShowShop(false)}
      />

      <DiaryModal
        isOpen={showDiary}
        hamsterName={gameState.name}
        breed={gameState.breed}
        entries={gameState.diary}
        onClose={() => setShowDiary(false)}
      />

      <PolaroidPreviewModal
        draft={polaroidDraft}
        onSaveToAlbum={handleSaveToAlbum}
        onClose={() => setPolaroidDraft(null)}
      />

      <AlbumModal
        isOpen={showAlbum}
        photos={albumPhotos}
        onDeletePhoto={handleDeleteAlbumPhoto}
        onClose={() => setShowAlbum(false)}
      />

      <WheelCountdownOverlay
        active={wheelPhase === 'RUNNING'}
        remainingMs={wheelRemainingMs}
        tapCount={wheelTapCount}
        onTap={handleWheelTap}
      />

      <WheelResultModal
        result={wheelPhase === 'RESULT' ? wheelResult : null}
        hamsterName={gameState.name}
        onClaim={handleClaimWheelReward}
      />

      {cameraFlash && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-50 bg-white animate-camera-flash"
        />
      )}
    </div>
  );
}
