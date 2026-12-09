export type HamsterBreedId =
  | 'CREAM_GOLDEN'
  | 'PUDDING'
  | 'SILVER_FOX'
  | 'GRAY_STRIPE';

export type WallpaperId =
  | 'WARM_APRICOT'
  | 'SAKURA_PINK'
  | 'MINT_FOREST'
  | 'STARRY_NIGHT';

export type BeddingId =
  | 'OAT_SHAVINGS'
  | 'MARSHMALLOW_PINK'
  | 'MEADOW_GRASS'
  | 'PICNIC_BLANKET';

export type BottleId =
  | 'CLASSIC_CLEAR'
  | 'CARROT'
  | 'STRAWBERRY'
  | 'HONEY_BEAR';

export type FloorToyId =
  | 'WOOD_HOUSE'
  | 'RAINBOW_WHEEL'
  | 'SAND_BATH'
  | 'SEESAW'
  | 'WOOD_BRIDGE'
  | 'SUCCULENT_POT';

export type HamsterAction =
  | 'IDLE'
  | 'WALKING'
  | 'EATING'
  | 'DRINKING'
  | 'WHEEL'
  | 'PETTED'
  | 'GROOMING'
  | 'SNIFFING'
  | 'NAPPING'
  | 'WINDOW_GAZING'
  | 'SAND_BATHING'
  | 'BURROW_NAP'
  | 'SURPRISED_ROLL';

export type DiaryEventType =
  | 'PET'
  | 'WEIGHT'
  | 'FULL_MEAL'
  | 'WHEEL'
  | 'CLEAN'
  | 'POKE_BUTT'
  | 'SNACK';

export type SnackId =
  | 'SUNFLOWER_SEED'
  | 'CHEESE'
  | 'STRAWBERRY'
  | 'CHICKEN';

export interface SnackItemConfig {
  id: SnackId;
  name: string;
  price: number;
  hungerGain: number;
  weightGain: number;
  sweetBuffSec: number;
  bonusCoinsMin: number;
  bonusCoinsMax: number;
  badgeText: string;
  diaryText: string | null;
}

export const SNACK_MENU: SnackItemConfig[] = [
  {
    id: 'SUNFLOWER_SEED',
    name: '经典葵花籽',
    price: 0,
    hungerGain: 20,
    weightGain: 1,
    sweetBuffSec: 0,
    bonusCoinsMin: 0,
    bonusCoinsMax: 0,
    badgeText: '饱食+20 · 体重+1g',
    diaryText: null,
  },
  {
    id: 'CHEESE',
    name: '香甜小奶酪',
    price: 10,
    hungerGain: 25,
    weightGain: 5,
    sweetBuffSec: 0,
    bonusCoinsMin: 0,
    bonusCoinsMax: 0,
    badgeText: '饱食+25 · 体重+5g',
    diaryText: '奶酪香喷喷，肚子圆滚滚~',
  },
  {
    id: 'STRAWBERRY',
    name: '冻干草莓干',
    price: 15,
    hungerGain: 0,
    weightGain: 0,
    sweetBuffSec: 60,
    bonusCoinsMin: 0,
    bonusCoinsMax: 0,
    badgeText: '心情100 · 跑轮金币+50%',
    diaryText: '草莓干甜到心巴上了，鼠生真是太幸福了！',
  },
  {
    id: 'CHICKEN',
    name: '鸡肉冻干粒',
    price: 20,
    hungerGain: 30,
    weightGain: 0,
    sweetBuffSec: 0,
    bonusCoinsMin: 15,
    bonusCoinsMax: 25,
    badgeText: '饱食+30 · 掉金币+15~25',
    diaryText: null,
  },
];

export interface DiaryEntry {
  id: string;
  timestamp: string;
  eventType: DiaryEventType;
  text: string;
}

export const DIARY_COPY_POOL: Record<
  Exclude<DiaryEventType, 'WEIGHT'>,
  string[]
> = {
  PET: [
    '今天主人一直戳我屁股，看在给了我瓜子的份上原谅 ta 啦。',
    '被摸得好舒服，本鼠鼠差点舒服得化成一滩水……',
    '主人的手指暖呼呼的，再多揉两下本鼠圆滚滚的腮帮子吧~',
  ],
  FULL_MEAL: [
    '两颊塞得满满当当，做仓鼠最幸福的时刻莫过于此~',
    '咔嚓咔嚓炫完一大碗香瓜子，今天也是幸福的干饭鼠！',
  ],
  WHEEL: [
    '在跑轮上跑出残影！今天本鼠鼠也是运动健将！',
    '呼哧呼哧跑完一万步，感觉待会可以再多啃两颗瓜子！',
  ],
  CLEAN: [
    '臭粑粑被悄悄清理走啦，我的小窝又香喷喷了。',
    '垫料被收拾得干干净净，本鼠鼠可以安心打滚啦~',
  ],
  POKE_BUTT: [
    '偷偷睡个午觉还被戳屁股，吓得我胡须都抖了三下！(╬ﾟдﾟ)',
    '哼！竟然偷袭本鼠埋在垫料里的小屁屁，收下赔偿金币才原谅你！',
  ],
  SNACK: [
    '草莓干甜到心巴上了，鼠生真是太幸福了！',
    '奶酪香喷喷，肚子圆滚滚~',
  ],
};

export const WEIGHT_MILESTONES = [50, 80, 100, 120] as const;

export const WEIGHT_DIARY_COPY: Record<number, string> = {
  50: '体重突破 50g 啦！圆滚滚小饭团形态正式达成！',
  80: '体重突破 80g 啦！我觉得自己现在像一块香喷喷的糯米糍！',
  100: '今天上秤居然 100g 了……我不是胖，我只是毛茸茸的！',
  120: '120g 豪宅年糕饼诞生！地心引力已经开始偏爱本鼠了！',
};

export interface BreedPalette {
  id: HamsterBreedId;
  name: string;
  tagline: string;
  furMain: string;
  furShade: string;
  furHighlight: string;
  stripeColor: string | null;
  stripeCount: 0 | 1 | 3;
  bellyColor: string;
  earOuter: string;
  earInner: string;
  outline: string;
  blush: string;
  nose: string;
  eye: string;
}

export const BREED_PALETTES: Record<HamsterBreedId, BreedPalette> = {
  CREAM_GOLDEN: {
    id: 'CREAM_GOLDEN',
    name: '奶油金丝熊',
    tagline: '暖呼呼的焦糖奶油小熊，软糯粘人',
    furMain: '#E8A864',
    furShade: '#CC8646',
    furHighlight: '#F7C98D',
    stripeColor: null,
    stripeCount: 0,
    bellyColor: '#FFF7E8',
    earOuter: '#D99352',
    earInner: '#F4A3B4',
    outline: '#5E3B25',
    blush: '#F6A4A2',
    nose: '#EA8D9B',
    eye: '#472B1B',
  },
  PUDDING: {
    id: 'PUDDING',
    name: '黄背线布丁',
    tagline: '像鸡蛋布丁一样Q弹，背上有一条焦糖线',
    furMain: '#F4D174',
    furShade: '#DFB352',
    furHighlight: '#FCE7A2',
    stripeColor: '#B87635',
    stripeCount: 1,
    bellyColor: '#FFF9EC',
    earOuter: '#DDA94B',
    earInner: '#F5A6B4',
    outline: '#5E3D23',
    blush: '#F49D98',
    nose: '#E88A97',
    eye: '#472B1B',
  },
  SILVER_FOX: {
    id: 'SILVER_FOX',
    name: '雪白银狐',
    tagline: '圆滚滚的雪花小团子，自带淡淡银灰背线',
    furMain: '#F6F3EE',
    furShade: '#E2DDD6',
    furHighlight: '#FFFFFF',
    stripeColor: '#A8B0BC',
    stripeCount: 1,
    bellyColor: '#FFFFFF',
    earOuter: '#D5D2D0',
    earInner: '#F3A8B9',
    outline: '#5A4640',
    blush: '#F7A9B5',
    nose: '#ED94A4',
    eye: '#46312D',
  },
  GRAY_STRIPE: {
    id: 'GRAY_STRIPE',
    name: '灰紫三线',
    tagline: '经典灰紫毛色与三条小背线，活力十足',
    furMain: '#9E96AA',
    furShade: '#81778F',
    furHighlight: '#BEB7C9',
    stripeColor: '#5F536C',
    stripeCount: 3,
    bellyColor: '#FAF5F0',
    earOuter: '#837A8F',
    earInner: '#F0A4B7',
    outline: '#4D3D4A',
    blush: '#EFA2B2',
    nose: '#E68A9B',
    eye: '#3C2D39',
  },
};

export const BREED_LIST: BreedPalette[] = [
  BREED_PALETTES.CREAM_GOLDEN,
  BREED_PALETTES.PUDDING,
  BREED_PALETTES.SILVER_FOX,
  BREED_PALETTES.GRAY_STRIPE,
];

export type ShopCategory = 'wallpaper' | 'bedding' | 'bottle' | 'toy';

export interface ShopItem {
  id: WallpaperId | BeddingId | BottleId | FloorToyId;
  category: ShopCategory;
  name: string;
  description: string;
  price: number;
  previewColors: string[];
}

export const SHOP_ITEMS: ShopItem[] = [
  // 1. 墙面与风景 (4款)
  {
    id: 'WARM_APRICOT',
    category: 'wallpaper',
    name: '暖阳杏色',
    description: '温柔治愈的奶油杏色墙面，窗外是暖阳微风小花园',
    price: 0,
    previewColors: ['#FCE8CC', '#F2CFA0', '#FFE894', '#9D6838'],
  },
  {
    id: 'SAKURA_PINK',
    category: 'wallpaper',
    name: '樱花粉墙',
    description: '甜美柔和的樱花淡粉墙面，点缀飘落粉樱花瓣与春景',
    price: 40,
    previewColors: ['#FCDCE5', '#F3B8C8', '#FF9EB8', '#A56A7A'],
  },
  {
    id: 'MINT_FOREST',
    category: 'wallpaper',
    name: '薄荷森林窗',
    description: '清新治愈的薄荷奶绿墙面，窗外是层叠森系松林绿意',
    price: 65,
    previewColors: ['#D5EFE0', '#AEDAC2', '#64A667', '#5E8A6E'],
  },
  {
    id: 'STARRY_NIGHT',
    category: 'wallpaper',
    name: '星空串灯夜景',
    description: '浪漫静谧的星夜墙面，墙上挂满发光闪烁的暖色小彩灯',
    price: 95,
    previewColors: ['#44446B', '#5A588A', '#FFE478', '#FF9CB8'],
  },

  // 2. 地板与垫料 (4款)
  {
    id: 'OAT_SHAVINGS',
    category: 'bedding',
    name: '燕麦木屑',
    description: '蓬松透气的天然浅米色燕麦木屑软垫料（默认）',
    price: 0,
    previewColors: ['#F3E6CE', '#E4D0AE', '#D9C098', '#FAF2E3'],
  },
  {
    id: 'MARSHMALLOW_PINK',
    category: 'bedding',
    name: '棉花糖粉纸棉',
    description: '软绵绵的草莓棉花糖粉白双色纸棉，踩上去像云朵',
    price: 45,
    previewColors: ['#FCE4EC', '#F6C6D6', '#FFF8FA', '#EBAEC2'],
  },
  {
    id: 'MEADOW_GRASS',
    category: 'bedding',
    name: '田园绿草坪',
    description: '生机勃勃的生态绿草坪垫料，点缀零星小白花与小雏菊',
    price: 70,
    previewColors: ['#BFE088', '#A3CA66', '#FFF8D6', '#83AD4B'],
  },
  {
    id: 'PICNIC_BLANKET',
    category: 'bedding',
    name: '格子野餐小毯',
    description: '铺在木屑上的暖杏红白格子野餐小毯，田园野餐氛围拉满',
    price: 85,
    previewColors: ['#F08F78', '#FFF3DF', '#E5B285', '#F3E6CE'],
  },

  // 3. 水壶款式 (4款)
  {
    id: 'CLASSIC_CLEAR',
    category: 'bottle',
    name: '经典透明',
    description: '清澈透亮的经典滚珠玻璃水壶，饮水一目了然',
    price: 0,
    previewColors: ['#DDF2FC', '#95D5F2', '#B7BFC7', '#7A8996'],
  },
  {
    id: 'CARROT',
    category: 'bottle',
    name: '胡萝卜',
    description: '元气满满的像素胡萝卜造型水壶，绿叶瓶盖超可爱',
    price: 55,
    previewColors: ['#F58634', '#FFA95E', '#67B85B', '#D9651E'],
  },
  {
    id: 'STRAWBERRY',
    category: 'bottle',
    name: '红草莓',
    description: '酸甜多汁的红彤彤像素大草莓水壶，点缀小黄籽与绿蒂',
    price: 70,
    previewColors: ['#EB5B6B', '#FF8E9A', '#FFE384', '#65B559'],
  },
  {
    id: 'HONEY_BEAR',
    category: 'bottle',
    name: '蜂蜜小熊奶瓶',
    description: '呆萌小熊耳朵造型的琥珀蜂蜜奶瓶，透着暖金蜂蜜光泽',
    price: 90,
    previewColors: ['#F0B24D', '#FFD882', '#C27A2C', '#FFF5D9'],
  },

  // 4. 地板玩具与摆件 (6款)
  {
    id: 'WOOD_HOUSE',
    category: 'toy',
    name: '原木小窝',
    description: '天然蜂蜜原木生态小屋，鼠鼠闲着时会趴在窝门口打盹',
    price: 0,
    previewColors: ['#C98C52', '#9C6330', '#77BD5E', '#EEDBBE'],
  },
  {
    id: 'RAINBOW_WHEEL',
    category: 'toy',
    name: '彩虹跑轮',
    description: '将跑轮升级为梦幻七彩马卡龙跑轮，闪亮又吸睛',
    price: 80,
    previewColors: ['#F58A8A', '#F7CE68', '#83D4A2', '#89BCEE'],
  },
  {
    id: 'SAND_BATH',
    category: 'toy',
    name: '蓝色陶瓷浴沙盆',
    description: '鼠鼠最爱的细腻浴沙池，它会自己跑进去扭扭打滚洗澡！',
    price: 65,
    previewColors: ['#7DC5E8', '#529EC7', '#FFF5E0', '#A8E0FA'],
  },
  {
    id: 'SEESAW',
    category: 'toy',
    name: '迷你实木跷跷板',
    description: '摆在场地中央的趣味蜂蜜木跷跷板，豪宅游乐感满分',
    price: 75,
    previewColors: ['#D49558', '#A86E37', '#F2C58A', '#734722'],
  },
  {
    id: 'WOOD_BRIDGE',
    category: 'toy',
    name: '拱形独木桥',
    description: '天然原木条拼接的迷你小拱桥，跨在阳光软垫上超精致',
    price: 70,
    previewColors: ['#B87C44', '#8F5829', '#DEB07A', '#6A4121'],
  },
  {
    id: 'SUCCULENT_POT',
    category: 'toy',
    name: '桌面小多肉盆栽',
    description: '迷你原木小方桌搭配肥嘟嘟像素多肉植物，增添自然生机',
    price: 60,
    previewColors: ['#7BC46E', '#F094A8', '#D97B4C', '#BA7E48'],
  },
];

export interface LitterItem {
  id: string;
  u: number;
  v: number;
  kind: 'POOP' | 'SEED_SHELL';
}

export interface EquippedDecor {
  wallpaper: WallpaperId;
  bedding: BeddingId;
  bottle: BottleId;
  placedToys: FloorToyId[];
}

export interface HamsterSaveState {
  adopted: boolean;
  name: string;
  breed: HamsterBreedId;
  hunger: number; // 0 ~ 100
  thirst: number; // 0 ~ 100
  cleanliness: number; // 0 ~ 100
  weight: number; // 20 ~ 130 (grams)
  coins: number;
  litter: LitterItem[];
  ownedWallpapers: WallpaperId[];
  ownedBeddings: BeddingId[];
  ownedBottles: BottleId[];
  ownedToys: FloorToyId[];
  equipped: EquippedDecor;
  diary: DiaryEntry[];
  hasUnreadDiary: boolean;
  reachedMilestones: number[];
  sweetBuffRemainingSec: number;
}

export interface FloatingFeedback {
  id: string;
  text: string;
  color: string;
  u: number;
  v: number;
  z: number;
  createdAt: number;
  kind:
    | 'TEXT'
    | 'HEART'
    | 'FLOWER'
    | 'COIN'
    | 'NOTE'
    | 'ZZZ'
    | 'SAND'
    | 'EXCLAMATION'
    | 'SWEAT'
    | 'SPARK'
    | 'RAINBOW_STAR';
}

export interface WheelRushTierResult {
  tier: 1 | 2 | 3 | 4;
  taps: number;
  cps: number;
  badgeLabel: string;
  title: string;
  comment: string;
  coinsGain: number;
  sweetBuffBonusCoins: number;
  hungerDelta: number;
  thirstDelta: number;
  rainbowStars: boolean;
  diaryText: string | null;
}

export const LIGHTSPEED_DIARY_TEXT =
  '今天和主人一起突破了光速！我感觉自己快要起飞啦！🚀';

export function evaluateWheelRushResult(
  taps: number,
  sweetBuffActive = false
): WheelRushTierResult {
  const cps = Number((taps / 5).toFixed(1));
  const withBuff = (baseCoins: number) => {
    const finalCoins = sweetBuffActive
      ? Math.round(baseCoins * 1.5)
      : baseCoins;
    return {
      coinsGain: finalCoins,
      sweetBuffBonusCoins: finalCoins - baseCoins,
    };
  };

  if (taps >= 45) {
    return {
      tier: 4,
      taps,
      cps,
      badgeLabel: '神仙双人手速',
      title: '🔥「超光速火花糯米糍」🔥',
      comment: '“神仙手速！！跑轮擦出了宇宙火花！今天谁也追不上本鼠！”',
      ...withBuff(100),
      hungerDelta: 0,
      thirstDelta: 0,
      rainbowStars: true,
      diaryText: LIGHTSPEED_DIARY_TEXT,
    };
  }
  if (taps >= 30) {
    return {
      tier: 3,
      taps,
      cps,
      badgeLabel: '极速爆发',
      title: '⚡「极速旋风小飞鼠」',
      comment: '“跑出残影！跑轮都要被你俩点起飞啦！”',
      ...withBuff(50),
      hungerDelta: -8,
      thirstDelta: -10,
      rainbowStars: false,
      diaryText: null,
    };
  }
  if (taps >= 15) {
    return {
      tier: 2,
      taps,
      cps,
      badgeLabel: '标准达标',
      title: '💨「活力运动健将」',
      comment: '“有模有样！小短腿倒腾得挺快，肚皮都跑热啦！”',
      ...withBuff(25),
      hungerDelta: -6,
      thirstDelta: -8,
      rainbowStars: false,
      diaryText: null,
    };
  }
  return {
    tier: 1,
    taps,
    cps,
    badgeLabel: '散步摸鱼',
    title: '🐾「慢吞吞散步鼠」',
    comment: '“鼠鼠表示：今天天气真好，主要是出来看风景哒~”',
    ...withBuff(10),
    hungerDelta: -4,
    thirstDelta: -5,
    rainbowStars: false,
    diaryText: null,
  };
}

export const INITIAL_GAME_STATE: HamsterSaveState = {
  adopted: false,
  name: '团子',
  breed: 'CREAM_GOLDEN',
  hunger: 70,
  thirst: 70,
  cleanliness: 100,
  weight: 30,
  coins: 0,
  litter: [],
  ownedWallpapers: ['WARM_APRICOT'],
  ownedBeddings: ['OAT_SHAVINGS'],
  ownedBottles: ['CLASSIC_CLEAR'],
  ownedToys: ['WOOD_HOUSE'],
  equipped: {
    wallpaper: 'WARM_APRICOT',
    bedding: 'OAT_SHAVINGS',
    bottle: 'CLASSIC_CLEAR',
    placedToys: ['WOOD_HOUSE'],
  },
  diary: [],
  hasUnreadDiary: false,
  reachedMilestones: [],
  sweetBuffRemainingSec: 0,
};

export const MIN_WEIGHT = 20;
export const MAX_WEIGHT = 130;
export const MAX_LITTER = 5;
export const MAX_DIARY_ENTRIES = 20;
export const MAX_ALBUM_PHOTOS = 12;
export const PET_COOLDOWN_MS = 5000;
export const WHEEL_DURATION_MS = 5000;

export type PolaroidFilterId =
  | 'CREAM_ORIGINAL'
  | 'RETRO_FILM'
  | 'SAKURA_SWEET'
  | 'BW_HEADLINE';

export const POLAROID_FILTER_OPTIONS: Array<{
  id: PolaroidFilterId;
  label: string;
}> = [
  { id: 'CREAM_ORIGINAL', label: '奶油原片' },
  { id: 'RETRO_FILM', label: '复古胶片' },
  { id: 'SAKURA_SWEET', label: '樱花甜心' },
  { id: 'BW_HEADLINE', label: '黑白头条' },
];

export interface PolaroidDraft {
  sourceCanvasDataUrl: string;
  hamsterName: string;
  weight: number;
  bodyStage: string;
  dateStr: string;
  digitalDateStr: string;
  stampText: string;
}

export interface AlbumPhoto {
  id: string;
  thumbDataUrl: string;
  filter: PolaroidFilterId;
  hamsterName: string;
  weight: number;
  bodyStage: string;
  dateStr: string;
  stampText: string;
  createdAt: number;
}

export function getActionPolaroidStamp(action: HamsterAction): string {
  switch (action) {
    case 'EATING':
      return '🍓干饭时刻';
    case 'BURROW_NAP':
      return '💤偷拍圆屁股';
    case 'NAPPING':
      return '💤甜睡小糯米';
    case 'WHEEL':
      return '⚡极速狂飙';
    case 'SAND_BATHING':
      return '🫧浴沙滚滚乐';
    case 'GROOMING':
      return '✨认真洗脸中';
    case 'DRINKING':
      return '💧咕嘟喝水忙';
    case 'WINDOW_GAZING':
      return '☀️窗边发呆中';
    case 'PETTED':
      return '💕贴贴撒娇中';
    case 'SURPRISED_ROLL':
      return '💥吓成小毛球';
    case 'SNIFFING':
      return '👃嗅嗅找零食';
    case 'IDLE':
    case 'WALKING':
    default:
      return '✨今日份可爱';
  }
}

