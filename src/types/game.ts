export type HamsterBreedId =
  | 'CREAM_GOLDEN'
  | 'PUDDING'
  | 'SILVER_FOX'
  | 'GRAY_STRIPE';

export type WallpaperId = 'WARM_APRICOT' | 'SAKURA_PINK';
export type BottleId = 'CLASSIC_CLEAR' | 'CARROT';
export type FloorToyId = 'WOOD_HOUSE' | 'RAINBOW_WHEEL';

export type HamsterAction =
  | 'IDLE'
  | 'WALKING'
  | 'EATING'
  | 'DRINKING'
  | 'WHEEL'
  | 'PETTED';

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

export type ShopCategory = 'wallpaper' | 'bottle' | 'toy';

export interface ShopItem {
  id: WallpaperId | BottleId | FloorToyId;
  category: ShopCategory;
  name: string;
  description: string;
  price: number;
  previewColors: string[];
}

export const SHOP_ITEMS: ShopItem[] = [
  {
    id: 'WARM_APRICOT',
    category: 'wallpaper',
    name: '暖阳杏色壁纸',
    description: '温柔治愈的奶油杏色调墙面与蜂蜜原木踢脚线',
    price: 0,
    previewColors: ['#FCE8CC', '#F2CFA0', '#9D6838'],
  },
  {
    id: 'SAKURA_PINK',
    category: 'wallpaper',
    name: '樱花粉壁纸',
    description: '甜美柔和的樱花淡粉墙面，点缀飘落花瓣纹样',
    price: 40,
    previewColors: ['#FCDCE5', '#F3B8C8', '#A56A7A'],
  },
  {
    id: 'CLASSIC_CLEAR',
    category: 'bottle',
    name: '透明经典水壶',
    description: '清澈透亮的经典滚珠玻璃水壶，饮水一目了然',
    price: 0,
    previewColors: ['#DDF2FC', '#95D5F2', '#B7BFC7'],
  },
  {
    id: 'CARROT',
    category: 'bottle',
    name: '胡萝卜水壶',
    description: '元气满满的像素胡萝卜造型水壶，绿叶瓶盖超可爱',
    price: 55,
    previewColors: ['#F58634', '#D9651E', '#67B85B'],
  },
  {
    id: 'WOOD_HOUSE',
    category: 'toy',
    name: '原木小窝',
    description: '天然蜂蜜原木生态小屋，搭配经典原木跑轮',
    price: 0,
    previewColors: ['#C98C52', '#9C6330', '#EEDBBE'],
  },
  {
    id: 'RAINBOW_WHEEL',
    category: 'toy',
    name: '彩虹跑轮',
    description: '将跑轮升级为梦幻七彩马卡龙跑轮，并增添彩虹拱桥玩具',
    price: 80,
    previewColors: ['#F58A8A', '#F7CE68', '#83D4A2', '#89BCEE'],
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
  bottle: BottleId;
  toy: FloorToyId;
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
  ownedBottles: BottleId[];
  ownedToys: FloorToyId[];
  equipped: EquippedDecor;
}

export interface FloatingFeedback {
  id: string;
  text: string;
  color: string;
  u: number;
  v: number;
  z: number;
  createdAt: number;
  kind: 'TEXT' | 'HEART' | 'FLOWER' | 'COIN' | 'SWEAT';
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
  ownedBottles: ['CLASSIC_CLEAR'],
  ownedToys: ['WOOD_HOUSE'],
  equipped: {
    wallpaper: 'WARM_APRICOT',
    bottle: 'CLASSIC_CLEAR',
    toy: 'WOOD_HOUSE',
  },
};

export const MIN_WEIGHT = 20;
export const MAX_WEIGHT = 130;
export const MAX_LITTER = 5;
export const PET_COOLDOWN_MS = 5000;
export const WHEEL_DURATION_MS = 5000;
