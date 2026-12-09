import React from 'react';
import { SNACK_MENU, SnackId, SnackItemConfig } from '../types/game';
import { soundEngine } from '../utils/sound';
import {
  PixelCheeseIcon,
  PixelChickenCubeIcon,
  PixelCloseIcon,
  PixelCoinIcon,
  PixelSeedIcon,
  PixelStrawberryIcon,
} from './PixelIcons';

interface SnackTrayPopoverProps {
  isOpen: boolean;
  coins: number;
  onSelectSnack: (snack: SnackItemConfig) => void;
  onClose: () => void;
}

function renderSnackIcon(id: SnackId) {
  switch (id) {
    case 'CHEESE':
      return <PixelCheeseIcon className="w-7 h-7" />;
    case 'STRAWBERRY':
      return <PixelStrawberryIcon className="w-7 h-7" />;
    case 'CHICKEN':
      return <PixelChickenCubeIcon className="w-7 h-7" />;
    case 'SUNFLOWER_SEED':
    default:
      return <PixelSeedIcon className="w-7 h-7" />;
  }
}

export const SnackTrayPopover: React.FC<SnackTrayPopoverProps> = ({
  isOpen,
  coins,
  onSelectSnack,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="animate-snack-tray-pop pixel-biscuit-panel absolute bottom-full mb-2.5 left-0 z-30 w-[88vw] max-w-[336px] sm:w-[376px] sm:max-w-none p-1.5 sm:p-2 text-[#4D3322]"
      role="dialog"
      aria-label="仓鼠零食自助餐托盘"
    >
      {/* Top-right Sprout Lands Close Button */}
      <button
        type="button"
        onClick={() => {
          soundEngine.playClick();
          onClose();
        }}
        aria-label="关闭零食托盘"
        className="pixel-biscuit-btn absolute -top-1 -right-1 z-10 p-1 cursor-pointer"
      >
        <PixelCloseIcon className="w-3.5 h-3.5" />
      </button>

      <div className="flex items-center justify-between pr-8 mb-1.5">
        <span className="font-pixel-display text-sm sm:text-base font-bold text-[#4D3322]">
          仓鼠零食自助餐
        </span>
        <span className="text-[11px] font-bold text-[#7A5438]">
          挑一款喂鼠鼠吧~
        </span>
      </div>

      {/* 4 Wooden Snack Tray Slots */}
      <div className="pixel-biscuit-inset p-1.5 bg-[#DFBE95]">
        <div className="grid grid-cols-2 gap-1.5">
          {SNACK_MENU.map((snack) => {
            const affordable = coins >= snack.price;
            return (
              <button
                key={snack.id}
                type="button"
                onClick={() => onSelectSnack(snack)}
                className={`pixel-biscuit-btn flex flex-col items-start justify-between gap-1 p-1.5 text-left cursor-pointer ${
                  !affordable ? 'opacity-70' : ''
                }`}
              >
                <div className="flex items-center gap-1.5 w-full">
                  {renderSnackIcon(snack.id)}
                  <div className="min-w-0 flex-1">
                    <div className="font-pixel-display text-xs sm:text-sm font-bold text-[#4D3322] truncate">
                      {snack.name}
                    </div>
                    <div className="mt-0.5">
                      {snack.price === 0 ? (
                        <span className="inline-block px-1.5 py-0 bg-[#A6C85C] border border-[#564331] text-[10px] font-bold text-[#2F4012]">
                          免费
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-[#75481B] tabular-nums">
                          <PixelCoinIcon className="w-3 h-3" />
                          <span>{snack.price}</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="w-full text-[10px] font-bold text-[#6E4F39] leading-tight bg-[#FFF6E6]/75 px-1 py-0.5 border border-[#C7A178]">
                  {snack.badgeText}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
