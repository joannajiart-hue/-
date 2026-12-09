import React, { useEffect, useRef, useState } from 'react';
import { WheelRushTierResult } from '../types/game';
import { PixelCoinIcon, PixelSparkleIcon, PixelWheelIcon } from './PixelIcons';

interface WheelCountdownOverlayProps {
  active: boolean;
  remainingMs: number;
  tapCount: number;
  onTap: () => void;
}

export const WheelCountdownOverlay: React.FC<WheelCountdownOverlayProps> = ({
  active,
  remainingMs,
  tapCount,
  onTap,
}) => {
  const [tapPulse, setTapPulse] = useState(false);
  const pulseTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (pulseTimerRef.current) window.clearTimeout(pulseTimerRef.current);
    };
  }, []);

  if (!active) return null;

  const remainingSec = Math.max(0, remainingMs / 1000).toFixed(1);
  const currentStage =
    tapCount >= 45
      ? { label: '🔥 超光速火花中！', color: 'text-[#C93B2B]' }
      : tapCount >= 30
      ? { label: '⚡ 极速残影爆发！', color: 'text-[#9B5416]' }
      : tapCount >= 15
      ? { label: '💨 活力加速奔跑！', color: 'text-[#4D7720]' }
      : { label: '🐾 刚刚热身起步~', color: 'text-[#6E4F39]' };

  const progressRatio = Math.min(1, tapCount / 45);
  const filledTicks = Math.round(progressRatio * 10);

  const triggerTap = () => {
    setTapPulse(true);
    if (pulseTimerRef.current) window.clearTimeout(pulseTimerRef.current);
    pulseTimerRef.current = window.setTimeout(() => setTapPulse(false), 75);
    onTap();
  };

  return (
    <div
      className="fixed inset-0 z-40 flex flex-col items-center justify-start pt-1.5 sm:pt-2.5 px-2 sm:px-4 select-none touch-manipulation cursor-pointer bg-transparent"
      onPointerDown={(e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        triggerTap();
      }}
      role="region"
      aria-label="5秒跑轮狂飙连击挑战，点击屏幕任意位置或按钮加速"
    >
      {/* Compact top-pinned floating HUD bar — keeps the entire mansion, wheel & hamster 100% unobstructed */}
      <div className="pixel-biscuit-panel w-[92vw] max-w-[92vw] sm:w-full sm:max-w-2xl mx-auto px-1.5 sm:px-2 py-1 text-[#4D3322] shadow-none">
        <div className="flex items-center justify-between gap-1.5 sm:gap-3">
          {/* Left: Countdown + Live Combo + Compact Progress Bar */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-1.5 sm:gap-2 text-xs sm:text-sm font-bold leading-tight">
              <div className="flex items-center gap-1 sm:gap-1.5 min-w-0">
                <PixelWheelIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="font-pixel-display text-xs sm:text-base text-[#4D3322] tabular-nums truncate">
                  狂点加速！⏱️ {remainingSec}s
                </span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0 tabular-nums">
                <span className={`hidden sm:inline text-xs ${currentStage.color}`}>
                  {currentStage.label}
                </span>
                <span className="text-xs sm:text-sm font-bold text-[#4D3322]">
                  {tapCount}次
                </span>
              </div>
            </div>

            <div className="grid grid-cols-10 gap-[2px] p-[2px] mt-1 bg-[#6D4E3B]">
              {Array.from({ length: 10 }).map((_, idx) => {
                const filled = idx < filledTicks;
                const tickColor = !filled
                  ? '#836A5C'
                  : idx >= 8
                  ? '#FF6B5B'
                  : idx >= 6
                  ? '#F4B43F'
                  : '#A2C45B';
                const topColor = !filled
                  ? '#6F584B'
                  : idx >= 8
                  ? '#FFB0A6'
                  : idx >= 6
                  ? '#FFE38A'
                  : '#C7E382';
                return (
                  <div
                    key={idx}
                    className="h-2"
                    style={{
                      backgroundColor: tickColor,
                      borderTop: `2px solid ${topColor}`,
                    }}
                  />
                );
              })}
            </div>
          </div>

          {/* Right: Compact Prominent Pixel TAP Button */}
          <button
            type="button"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                triggerTap();
              }
            }}
            className={`pixel-biscuit-btn-gold shrink-0 py-1 px-2 sm:px-3.5 font-pixel-display text-xs sm:text-base font-bold whitespace-nowrap cursor-pointer ${
              tapPulse ? 'is-tapped' : ''
            }`}
          >
            ⚡ TAP 加油！⚡
          </button>
        </div>
      </div>
    </div>
  );
};

interface WheelResultModalProps {
  result: WheelRushTierResult | null;
  hamsterName: string;
  onClaim: () => void;
}

export const WheelResultModal: React.FC<WheelResultModalProps> = ({
  result,
  hamsterName,
  onClaim,
}) => {
  if (!result) return null;

  const badgeBg =
    result.tier === 4
      ? 'bg-[#FFE0D6] border-[#C94B38] text-[#A12C1D]'
      : result.tier === 3
      ? 'bg-[#FFF0C4] border-[#C88822] text-[#8F5212]'
      : result.tier === 2
      ? 'bg-[#E3F1C5] border-[#6E9434] text-[#3F5C17]'
      : 'bg-[#F3DFC1] border-[#9C734B] text-[#6E4F39]';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-[#3D2819]/60"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wheel-result-title"
    >
      <div className="pixel-biscuit-panel w-[92vw] max-w-[92vw] sm:w-full sm:max-w-md max-h-[88vh] overflow-y-auto p-2 sm:p-3 text-[#4D3322] text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <PixelWheelIcon className="w-6 h-6 sm:w-7 sm:h-7" />
          <h2
            id="wheel-result-title"
            className="font-pixel-display text-xl sm:text-2xl font-bold text-[#4D3322]"
          >
            狂飙成绩单
          </h2>
          <PixelWheelIcon className="w-6 h-6 sm:w-7 sm:h-7" />
        </div>

        {/* Score & Tier Box */}
        <div className="pixel-biscuit-inset p-2 sm:p-3 bg-[#F6E4C9]">
          <div className="text-xs font-bold text-[#6E4F39]">
            {hamsterName}的 5 秒总点击次数
          </div>
          <div className="font-pixel-display text-3xl sm:text-4xl font-bold text-[#4D3322] mt-0.5 tabular-nums">
            {result.taps} <span className="text-base sm:text-lg">次</span>
          </div>
          <div className="text-[11px] font-bold text-[#8A5B32] tabular-nums">
            平均手速 {result.cps} 次/秒 · {result.badgeLabel}
          </div>

          <div
            className={`mt-2 sm:mt-2.5 inline-block max-w-full px-2.5 sm:px-3 py-1 border-2 font-pixel-display text-sm sm:text-lg font-bold whitespace-normal break-words ${badgeBg}`}
          >
            {result.title}
          </div>

          <p className="mt-2 sm:mt-2.5 text-xs sm:text-sm font-medium text-[#543723] leading-relaxed bg-[#FFF7EA] border-2 border-[#C7A178] px-2 sm:px-2.5 py-1.5 sm:py-2 whitespace-normal break-words">
            {result.comment}
          </p>
        </div>

        {/* Reward Summary */}
        <div className="pixel-biscuit-inset mt-2 sm:mt-2.5 p-2 sm:p-2.5 bg-[#EED6B5]">
          <div className="text-xs font-bold text-[#6E4F39] mb-1.5">
            本次跑轮结算奖励
          </div>
          <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-bold">
            <span className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-0.5 bg-[#FFF4D6] border-2 border-[#9B6B2F] text-[#5E3A1B] tabular-nums">
              <PixelCoinIcon className="w-4 h-4" />
              金币 +{result.coinsGain}
            </span>
            {result.hungerDelta !== 0 && (
              <span className="px-2 py-0.5 bg-[#FCE6CE] border-2 border-[#A66B43] text-[#7B4022] text-xs tabular-nums">
                饱食 {result.hungerDelta}
              </span>
            )}
            {result.thirstDelta !== 0 && (
              <span className="px-2 py-0.5 bg-[#E2F3FC] border-2 border-[#5A8AA8] text-[#2F5B78] text-xs tabular-nums">
                水分 {result.thirstDelta}
              </span>
            )}
          </div>
          {result.sweetBuffBonusCoins > 0 && (
            <div className="mt-1.5 inline-block max-w-full px-2 py-0.5 bg-[#FFE8EE] border border-[#D47088] text-[#A83853] text-[11px] font-bold tabular-nums whitespace-normal">
              🍓 甜度爆表 Buff 加成：额外 +{result.sweetBuffBonusCoins} 金币（+50%）！
            </div>
          )}
          {result.rainbowStars && (
            <div className="mt-2 inline-flex flex-wrap items-center justify-center gap-1 text-xs font-bold text-[#B03425]">
              <PixelSparkleIcon className="w-4 h-4" />
              <span>头顶持续冒 3 秒彩虹星星 + 秘密日记已自动记录！</span>
            </div>
          )}
        </div>

        {/* Pixel Wooden Claim Button */}
        <div className="mt-2.5 sm:mt-3">
          <button
            type="button"
            onClick={onClaim}
            className="pixel-biscuit-btn-brown w-full py-2 px-4 font-pixel-display text-base sm:text-lg font-bold cursor-pointer"
          >
            收下奖励
          </button>
        </div>
      </div>
    </div>
  );
};
