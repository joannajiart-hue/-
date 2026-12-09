import React from 'react';

interface IconProps {
  className?: string;
}

/** 像素瓜子 (Pixel Sunflower Seed) */
export const PixelSeedIcon: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    className={`pixelated-canvas shrink-0 ${className}`}
    aria-hidden="true"
  >
    {/* Outline */}
    <rect x="6" y="1" width="3" height="1" fill="#5D3E29" />
    <rect x="5" y="2" width="1" height="2" fill="#5D3E29" />
    <rect x="9" y="2" width="1" height="2" fill="#5D3E29" />
    <rect x="4" y="4" width="1" height="3" fill="#5D3E29" />
    <rect x="10" y="4" width="1" height="3" fill="#5D3E29" />
    <rect x="3" y="7" width="1" height="4" fill="#5D3E29" />
    <rect x="11" y="7" width="1" height="4" fill="#5D3E29" />
    <rect x="4" y="11" width="1" height="2" fill="#5D3E29" />
    <rect x="10" y="11" width="1" height="2" fill="#5D3E29" />
    <rect x="5" y="13" width="6" height="1" fill="#5D3E29" />
    <rect x="6" y="14" width="4" height="1" fill="#5D3E29" />
    {/* Shell base */}
    <rect x="6" y="2" width="3" height="2" fill="#6F5848" />
    <rect x="5" y="4" width="5" height="3" fill="#6F5848" />
    <rect x="4" y="7" width="7" height="4" fill="#6F5848" />
    <rect x="5" y="11" width="5" height="2" fill="#6F5848" />
    {/* Cream stripes */}
    <rect x="7" y="2" width="1" height="11" fill="#F5E9D3" />
    <rect x="5" y="6" width="1" height="6" fill="#E3D2B7" />
    <rect x="9" y="6" width="1" height="6" fill="#E3D2B7" />
    <rect x="7" y="4" width="1" height="3" fill="#FFFDF7" />
  </svg>
);

/** 迷你像素水壶 (Mini Pixel Water Bottle) */
export const PixelBottleIcon: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    className={`pixelated-canvas shrink-0 ${className}`}
    aria-hidden="true"
  >
    {/* Cap */}
    <rect x="6" y="1" width="4" height="1" fill="#5D3E29" />
    <rect x="5" y="2" width="6" height="2" fill="#5D3E29" />
    <rect x="6" y="2" width="4" height="1" fill="#B5C3CF" />
    {/* Bottle body outline */}
    <rect x="4" y="4" width="8" height="8" fill="#5D3E29" />
    {/* Glass + Water */}
    <rect x="5" y="5" width="6" height="2" fill="#E8F7FF" />
    <rect x="5" y="7" width="6" height="4" fill="#6FC5EE" />
    <rect x="6" y="5" width="1" height="5" fill="#FFFFFF" />
    <rect x="9" y="8" width="1" height="1" fill="#CBEFFF" />
    {/* Metal nozzle */}
    <rect x="7" y="12" width="2" height="2" fill="#5D3E29" />
    <rect x="6" y="13" width="2" height="2" fill="#9AA8B5" />
    <rect x="5" y="14" width="1" height="1" fill="#6FC5EE" />
  </svg>
);

/** 迷你像素跑轮 (Mini Pixel Exercise Wheel) */
export const PixelWheelIcon: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    className={`pixelated-canvas shrink-0 ${className}`}
    aria-hidden="true"
  >
    {/* Stand base */}
    <rect x="2" y="14" width="12" height="1" fill="#5D3E29" />
    <rect x="3" y="13" width="10" height="1" fill="#B9824A" />
    <rect x="5" y="11" width="1" height="2" fill="#7D512B" />
    <rect x="10" y="11" width="1" height="2" fill="#7D512B" />
    {/* Outer wheel ring */}
    <rect x="5" y="1" width="6" height="1" fill="#5D3E29" />
    <rect x="3" y="2" width="2" height="1" fill="#5D3E29" />
    <rect x="11" y="2" width="2" height="1" fill="#5D3E29" />
    <rect x="2" y="3" width="1" height="7" fill="#5D3E29" />
    <rect x="13" y="3" width="1" height="7" fill="#5D3E29" />
    <rect x="3" y="10" width="2" height="1" fill="#5D3E29" />
    <rect x="11" y="10" width="2" height="1" fill="#5D3E29" />
    <rect x="5" y="11" width="6" height="1" fill="#5D3E29" />
    {/* Cream inner rim */}
    <rect x="5" y="2" width="6" height="1" fill="#E8B77B" />
    <rect x="3" y="3" width="2" height="7" fill="#E8B77B" />
    <rect x="11" y="3" width="2" height="7" fill="#E8B77B" />
    <rect x="5" y="10" width="6" height="1" fill="#E8B77B" />
    {/* Spokes */}
    <rect x="7" y="3" width="2" height="7" fill="#D5BA96" />
    <rect x="5" y="6" width="6" height="1" fill="#D5BA96" />
    {/* Center hub */}
    <rect x="7" y="5" width="2" height="3" fill="#6D4E3B" />
    <rect x="7" y="6" width="2" height="1" fill="#FFE07D" />
  </svg>
);

/** 像素小金币 (Pixel Coin) */
export const PixelCoinIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    className={`pixelated-canvas shrink-0 ${className}`}
    aria-hidden="true"
  >
    <rect x="5" y="1" width="6" height="1" fill="#6D4E3B" />
    <rect x="4" y="2" width="1" height="2" fill="#6D4E3B" />
    <rect x="11" y="2" width="1" height="2" fill="#6D4E3B" />
    <rect x="3" y="4" width="1" height="8" fill="#6D4E3B" />
    <rect x="12" y="4" width="1" height="8" fill="#6D4E3B" />
    <rect x="4" y="12" width="1" height="2" fill="#6D4E3B" />
    <rect x="11" y="12" width="1" height="2" fill="#6D4E3B" />
    <rect x="5" y="14" width="6" height="1" fill="#6D4E3B" />
    {/* Gold fill */}
    <rect x="5" y="2" width="6" height="12" fill="#F5C33B" />
    <rect x="4" y="4" width="8" height="8" fill="#F5C33B" />
    {/* Highlight & shadow */}
    <rect x="5" y="3" width="5" height="1" fill="#FFE98A" />
    <rect x="4" y="4" width="1" height="6" fill="#FFE98A" />
    <rect x="6" y="12" width="5" height="1" fill="#D4951F" />
    {/* Inner vertical glint */}
    <rect x="7" y="5" width="2" height="6" fill="#C98314" />
    <rect x="7" y="5" width="1" height="5" fill="#FFF3B8" />
  </svg>
);

/** 像素小商店图标 (Pixel Awning Store) */
export const PixelStoreIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    className={`pixelated-canvas shrink-0 ${className}`}
    aria-hidden="true"
  >
    <rect x="2" y="2" width="12" height="1" fill="#6D4E3B" />
    <rect x="1" y="3" width="14" height="4" fill="#6D4E3B" />
    <rect x="2" y="3" width="3" height="3" fill="#E87A6D" />
    <rect x="5" y="3" width="3" height="3" fill="#FFF5E1" />
    <rect x="8" y="3" width="3" height="3" fill="#E87A6D" />
    <rect x="11" y="3" width="3" height="3" fill="#FFF5E1" />
    <rect x="2" y="7" width="12" height="7" fill="#6D4E3B" />
    <rect x="3" y="7" width="10" height="6" fill="#F2D7B4" />
    <rect x="5" y="9" width="6" height="4" fill="#8C5D38" />
    <rect x="6" y="10" width="4" height="3" fill="#A5C75B" />
  </svg>
);

/** 像素迷你仓鼠图标 (Pixel Hamster Face) */
export const PixelHamsterIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    className={`pixelated-canvas shrink-0 ${className}`}
    aria-hidden="true"
  >
    {/* Ears */}
    <rect x="2" y="2" width="3" height="3" fill="#6D4E3B" />
    <rect x="11" y="2" width="3" height="3" fill="#6D4E3B" />
    <rect x="3" y="3" width="1" height="2" fill="#F4A3B4" />
    <rect x="12" y="3" width="1" height="2" fill="#F4A3B4" />
    {/* Head outline */}
    <rect x="4" y="3" width="8" height="1" fill="#6D4E3B" />
    <rect x="2" y="5" width="12" height="7" fill="#6D4E3B" />
    <rect x="3" y="12" width="10" height="2" fill="#6D4E3B" />
    {/* Fur & white cheeks */}
    <rect x="4" y="4" width="8" height="4" fill="#E8A864" />
    <rect x="3" y="5" width="10" height="6" fill="#E8A864" />
    <rect x="3" y="9" width="10" height="3" fill="#FFF7E8" />
    <rect x="4" y="12" width="8" height="1" fill="#FFF7E8" />
    {/* Eyes & blush & nose */}
    <rect x="5" y="7" width="1" height="2" fill="#472B1B" />
    <rect x="10" y="7" width="1" height="2" fill="#472B1B" />
    <rect x="4" y="9" width="2" height="1" fill="#F6A4A2" />
    <rect x="10" y="9" width="2" height="1" fill="#F6A4A2" />
    <rect x="7" y="9" width="2" height="1" fill="#EA8D9B" />
  </svg>
);

/** 像素叉号 (Sprout Lands X icon) */
export const PixelCloseIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 12 12"
    shapeRendering="crispEdges"
    className={`pixelated-canvas shrink-0 ${className}`}
    aria-hidden="true"
  >
    <rect x="2" y="2" width="2" height="2" fill="#8C664C" />
    <rect x="8" y="2" width="2" height="2" fill="#8C664C" />
    <rect x="4" y="4" width="4" height="4" fill="#8C664C" />
    <rect x="3" y="3" width="2" height="2" fill="#8C664C" />
    <rect x="7" y="3" width="2" height="2" fill="#8C664C" />
    <rect x="3" y="7" width="2" height="2" fill="#8C664C" />
    <rect x="7" y="7" width="2" height="2" fill="#8C664C" />
    <rect x="2" y="8" width="2" height="2" fill="#8C664C" />
    <rect x="8" y="8" width="2" height="2" fill="#8C664C" />
  </svg>
);

/** 像素小喇叭 (Pixel Speaker ON/OFF) */
export const PixelSpeakerIcon: React.FC<{ muted: boolean; className?: string }> = ({
  muted,
  className = 'w-5 h-5',
}) => (
  <svg
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    className={`pixelated-canvas shrink-0 ${className}`}
    aria-hidden="true"
  >
    <rect x="2" y="6" width="3" height="4" fill="#7D5D46" />
    <rect x="5" y="4" width="2" height="8" fill="#7D5D46" />
    <rect x="7" y="3" width="1" height="10" fill="#7D5D46" />
    {muted ? (
      <>
        <rect x="10" y="5" width="1" height="1" fill="#7D5D46" />
        <rect x="13" y="5" width="1" height="1" fill="#7D5D46" />
        <rect x="11" y="6" width="2" height="2" fill="#7D5D46" />
        <rect x="11" y="8" width="2" height="2" fill="#7D5D46" />
        <rect x="10" y="10" width="1" height="1" fill="#7D5D46" />
        <rect x="13" y="10" width="1" height="1" fill="#7D5D46" />
      </>
    ) : (
      <>
        <rect x="10" y="6" width="1" height="4" fill="#7D5D46" />
        <rect x="12" y="4" width="1" height="8" fill="#7D5D46" />
        <rect x="11" y="5" width="1" height="1" fill="#7D5D46" />
        <rect x="11" y="10" width="1" height="1" fill="#7D5D46" />
      </>
    )}
  </svg>
);

/** 像素小星星提示图标 */
export const PixelSparkleIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 12 12"
    shapeRendering="crispEdges"
    className={`pixelated-canvas shrink-0 ${className}`}
    aria-hidden="true"
  >
    <rect x="5" y="1" width="2" height="10" fill="#F2B63D" />
    <rect x="1" y="5" width="10" height="2" fill="#F2B63D" />
    <rect x="4" y="4" width="4" height="4" fill="#FFE688" />
    <rect x="5" y="5" width="2" height="2" fill="#FFFDF2" />
  </svg>
);

/** 像素秘密日记本图标 */
export const PixelDiaryIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    className={`pixelated-canvas shrink-0 ${className}`}
    aria-hidden="true"
  >
    {/* Outline */}
    <rect x="3" y="1" width="10" height="1" fill="#5E3A24" />
    <rect x="2" y="2" width="1" height="12" fill="#5E3A24" />
    <rect x="13" y="2" width="1" height="12" fill="#5E3A24" />
    <rect x="3" y="14" width="10" height="1" fill="#5E3A24" />
    {/* Spine */}
    <rect x="3" y="2" width="2" height="12" fill="#8C5938" />
    <rect x="3" y="4" width="1" height="1" fill="#D5A678" />
    <rect x="3" y="8" width="1" height="1" fill="#D5A678" />
    <rect x="3" y="11" width="1" height="1" fill="#D5A678" />
    {/* Kraft leather cover */}
    <rect x="5" y="2" width="8" height="12" fill="#DDA970" />
    <rect x="5" y="2" width="8" height="1" fill="#F3CFA0" />
    {/* Cream label patch on cover */}
    <rect x="6" y="4" width="6" height="5" fill="#FFF5E2" />
    <rect x="7" y="5" width="4" height="1" fill="#9E6E47" />
    <rect x="7" y="7" width="3" height="1" fill="#B88860" />
    {/* Cute pink ribbon bookmark peeking bottom */}
    <rect x="9" y="12" width="2" height="3" fill="#E86A7D" />
    <rect x="9" y="14" width="1" height="1" fill="#C44D60" />
  </svg>
);

/** 像素香甜小奶酪 (Pixel Swiss Cheese Wedge) */
export const PixelCheeseIcon: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    className={`pixelated-canvas shrink-0 ${className}`}
    aria-hidden="true"
  >
    {/* Outline */}
    <rect x="7" y="2" width="3" height="1" fill="#6D4E3B" />
    <rect x="5" y="3" width="2" height="1" fill="#6D4E3B" />
    <rect x="10" y="3" width="2" height="1" fill="#6D4E3B" />
    <rect x="3" y="4" width="2" height="1" fill="#6D4E3B" />
    <rect x="12" y="4" width="1" height="2" fill="#6D4E3B" />
    <rect x="2" y="5" width="1" height="7" fill="#6D4E3B" />
    <rect x="13" y="6" width="1" height="6" fill="#6D4E3B" />
    <rect x="3" y="12" width="10" height="1" fill="#6D4E3B" />
    {/* Cheese top highlight */}
    <rect x="7" y="3" width="3" height="1" fill="#FFF2A6" />
    <rect x="5" y="4" width="7" height="2" fill="#FFE36E" />
    <rect x="3" y="5" width="10" height="2" fill="#FFD147" />
    {/* Cheese front slice */}
    <rect x="3" y="7" width="10" height="5" fill="#F5B82E" />
    <rect x="3" y="11" width="10" height="1" fill="#D9931A" />
    {/* Swiss holes */}
    <rect x="5" y="8" width="2" height="2" fill="#D18414" />
    <rect x="9" y="7" width="2" height="2" fill="#D18414" />
    <rect x="8" y="10" width="2" height="1" fill="#D18414" />
    <rect x="7" y="5" width="2" height="1" fill="#E8A525" />
  </svg>
);

/** 像素冻干草莓干 (Pixel Strawberry) */
export const PixelStrawberryIcon: React.FC<IconProps> = ({
  className = 'w-6 h-6',
}) => (
  <svg
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    className={`pixelated-canvas shrink-0 ${className}`}
    aria-hidden="true"
  >
    {/* Leafy stem */}
    <rect x="7" y="1" width="2" height="2" fill="#538D44" />
    <rect x="4" y="2" width="8" height="2" fill="#67B552" />
    <rect x="6" y="2" width="4" height="1" fill="#8CD874" />
    {/* Berry outline */}
    <rect x="3" y="4" width="10" height="1" fill="#6E2E35" />
    <rect x="2" y="5" width="1" height="4" fill="#6E2E35" />
    <rect x="13" y="5" width="1" height="4" fill="#6E2E35" />
    <rect x="3" y="9" width="1" height="3" fill="#6E2E35" />
    <rect x="12" y="9" width="1" height="3" fill="#6E2E35" />
    <rect x="4" y="12" width="2" height="2" fill="#6E2E35" />
    <rect x="10" y="12" width="2" height="2" fill="#6E2E35" />
    <rect x="6" y="14" width="4" height="1" fill="#6E2E35" />
    {/* Berry fill */}
    <rect x="3" y="5" width="10" height="4" fill="#E84F60" />
    <rect x="4" y="9" width="8" height="3" fill="#E84F60" />
    <rect x="6" y="12" width="4" height="2" fill="#D13B4C" />
    {/* Highlight & golden seeds */}
    <rect x="4" y="5" width="2" height="3" fill="#FF8C98" />
    <rect x="7" y="6" width="1" height="1" fill="#FFE680" />
    <rect x="10" y="6" width="1" height="1" fill="#FFE680" />
    <rect x="5" y="9" width="1" height="1" fill="#FFE680" />
    <rect x="8" y="9" width="1" height="1" fill="#FFE680" />
    <rect x="10" y="10" width="1" height="1" fill="#FFE680" />
    <rect x="7" y="12" width="1" height="1" fill="#FFE680" />
  </svg>
);

/** 像素鸡肉冻干粒 (Pixel Freeze-Dried Chicken Cube) */
export const PixelChickenCubeIcon: React.FC<IconProps> = ({
  className = 'w-6 h-6',
}) => (
  <svg
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    className={`pixelated-canvas shrink-0 ${className}`}
    aria-hidden="true"
  >
    {/* Outline */}
    <rect x="4" y="2" width="8" height="1" fill="#6D4E3B" />
    <rect x="3" y="3" width="1" height="2" fill="#6D4E3B" />
    <rect x="12" y="3" width="1" height="2" fill="#6D4E3B" />
    <rect x="2" y="5" width="1" height="7" fill="#6D4E3B" />
    <rect x="13" y="5" width="1" height="7" fill="#6D4E3B" />
    <rect x="3" y="12" width="10" height="2" fill="#6D4E3B" />
    {/* Top face */}
    <rect x="4" y="3" width="8" height="3" fill="#FFF3DC" />
    <rect x="5" y="4" width="5" height="1" fill="#FFFFFF" />
    {/* Front face */}
    <rect x="3" y="6" width="10" height="6" fill="#EAD0A8" />
    <rect x="9" y="6" width="4" height="6" fill="#D5B07F" />
    {/* Meat fiber flecks */}
    <rect x="4" y="7" width="3" height="1" fill="#C99A63" />
    <rect x="6" y="9" width="2" height="1" fill="#FFF5E2" />
    <rect x="10" y="8" width="2" height="1" fill="#B98852" />
    <rect x="4" y="11" width="5" height="1" fill="#C99A63" />
  </svg>
);

/** 像素复古拍立得相机图标 (Pixel Retro Camera) */
export const PixelCameraIcon: React.FC<IconProps> = ({
  className = 'w-5 h-5',
}) => (
  <svg
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    className={`pixelated-canvas shrink-0 ${className}`}
    aria-hidden="true"
  >
    {/* Top shutter & flash bump */}
    <rect x="3" y="3" width="2" height="1" fill="#5D3E29" />
    <rect x="6" y="2" width="4" height="1" fill="#5D3E29" />
    <rect x="6" y="3" width="4" height="1" fill="#F2D7B4" />
    {/* Camera body outline */}
    <rect x="2" y="4" width="12" height="1" fill="#5D3E29" />
    <rect x="1" y="5" width="1" height="8" fill="#5D3E29" />
    <rect x="14" y="5" width="1" height="8" fill="#5D3E29" />
    <rect x="2" y="13" width="12" height="1" fill="#5D3E29" />
    {/* Cream Polaroid top & warm coffee lower strip */}
    <rect x="2" y="5" width="12" height="5" fill="#FFF4E0" />
    <rect x="2" y="10" width="12" height="3" fill="#B98250" />
    {/* Rainbow stripe accent */}
    <rect x="3" y="10" width="1" height="3" fill="#E86A7D" />
    <rect x="4" y="10" width="1" height="3" fill="#F5C33B" />
    <rect x="5" y="10" width="1" height="3" fill="#6FC5EE" />
    {/* Flash window */}
    <rect x="11" y="6" width="2" height="2" fill="#5D3E29" />
    <rect x="11" y="6" width="1" height="1" fill="#FFE680" />
    {/* Shutter button */}
    <rect x="3" y="4" width="2" height="1" fill="#E86A7D" />
    {/* Lens ring & glass */}
    <rect x="6" y="6" width="4" height="4" fill="#5D3E29" />
    <rect x="7" y="7" width="2" height="2" fill="#476D8A" />
    <rect x="7" y="7" width="1" height="1" fill="#BCE8FF" />
  </svg>
);

/** 像素相册墙画框图标 (Pixel Photo Album Frame) */
export const PixelAlbumIcon: React.FC<IconProps> = ({
  className = 'w-5 h-5',
}) => (
  <svg
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    className={`pixelated-canvas shrink-0 ${className}`}
    aria-hidden="true"
  >
    {/* Wooden frame */}
    <rect x="1" y="2" width="14" height="1" fill="#5D3E29" />
    <rect x="1" y="3" width="1" height="10" fill="#5D3E29" />
    <rect x="14" y="3" width="1" height="10" fill="#5D3E29" />
    <rect x="1" y="13" width="14" height="1" fill="#5D3E29" />
    <rect x="2" y="3" width="12" height="10" fill="#FFF7EA" />
    {/* Inner photo sky */}
    <rect x="3" y="4" width="10" height="7" fill="#A6DCF4" />
    {/* Tiny pixel sun */}
    <rect x="10" y="5" width="2" height="2" fill="#FFE066" />
    {/* Hills */}
    <rect x="3" y="8" width="4" height="3" fill="#8BC452" />
    <rect x="4" y="7" width="2" height="1" fill="#A6D96A" />
    <rect x="7" y="9" width="6" height="2" fill="#73AC3F" />
    <rect x="9" y="8" width="3" height="1" fill="#8BC452" />
    {/* Tiny pin at top */}
    <rect x="7" y="1" width="2" height="2" fill="#E85A6B" />
  </svg>
);

