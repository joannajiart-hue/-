import React, { useState } from 'react';
import {
  BottleId,
  EquippedDecor,
  FloorToyId,
  SHOP_ITEMS,
  ShopCategory,
  ShopItem,
  WallpaperId,
} from '../types/game';
import { soundEngine } from '../utils/sound';
import { PixelCloseIcon, PixelCoinIcon } from './PixelIcons';

interface ShopModalProps {
  isOpen: boolean;
  coins: number;
  ownedWallpapers: WallpaperId[];
  ownedBottles: BottleId[];
  ownedToys: FloorToyId[];
  equipped: EquippedDecor;
  onBuyAndEquip: (item: ShopItem) => void;
  onEquip: (item: ShopItem) => void;
  onClose: () => void;
}

const CATEGORY_LABELS: Array<{ id: ShopCategory; label: string }> = [
  { id: 'wallpaper', label: '墙面壁纸' },
  { id: 'bottle', label: '水壶造型' },
  { id: 'toy', label: '地板玩具' },
];

export const ShopModal: React.FC<ShopModalProps> = ({
  isOpen,
  coins,
  ownedWallpapers,
  ownedBottles,
  ownedToys,
  equipped,
  onBuyAndEquip,
  onEquip,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<ShopCategory>('wallpaper');

  if (!isOpen) return null;

  const isOwned = (item: ShopItem): boolean => {
    if (item.category === 'wallpaper') {
      return ownedWallpapers.includes(item.id as WallpaperId);
    }
    if (item.category === 'bottle') {
      return ownedBottles.includes(item.id as BottleId);
    }
    return ownedToys.includes(item.id as FloorToyId);
  };

  const isEquipped = (item: ShopItem): boolean => {
    if (item.category === 'wallpaper') return equipped.wallpaper === item.id;
    if (item.category === 'bottle') return equipped.bottle === item.id;
    return equipped.toy === item.id;
  };

  const filteredItems = SHOP_ITEMS.filter((it) => it.category === activeTab);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#3D2819]/60"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shop-modal-title"
    >
      <div className="pixel-biscuit-panel relative w-full max-w-lg p-3 text-[#4D3322] max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onClose();
          }}
          aria-label="关闭商店"
          className="pixel-biscuit-btn absolute top-0 right-0 z-10 p-1 cursor-pointer"
        >
          <PixelCloseIcon className="w-4 h-4" />
        </button>

        <div className="flex flex-wrap items-center justify-between gap-3 pr-10 mb-4">
          <div>
            <h2
              id="shop-modal-title"
              className="font-pixel-display text-2xl font-bold text-[#4D3322]"
            >
              豪宅装扮商店
            </h2>
            <div className="flex items-center gap-1.5 text-sm text-[#6E4F39] mt-1 tabular-nums">
              <span>当前持有：</span>
              <PixelCoinIcon className="w-4 h-4" />
              <span className="font-bold text-[#7A4A17]">{coins}</span>
            </div>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          {CATEGORY_LABELS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setActiveTab(tab.id);
                }}
                className={`py-1 px-2 text-sm font-bold whitespace-nowrap cursor-pointer ${
                  active ? 'pixel-biscuit-btn-green' : 'pixel-biscuit-btn'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Items List */}
        <div className="space-y-2.5">
          {filteredItems.map((item) => {
            const owned = isOwned(item);
            const active = isEquipped(item);
            const affordable = coins >= item.price;

            return (
              <div
                key={item.id}
                className="pixel-biscuit-inset flex items-center justify-between gap-3 p-2"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {/* Pixel Swatch Icon */}
                  <div className="w-12 h-12 border-2 border-[#6D4E3B] bg-[#F5E6CE] p-1 shrink-0 grid grid-cols-2 gap-1">
                    {item.previewColors.slice(0, 4).map((hex, idx) => (
                      <span
                        key={idx}
                        className="block w-full h-full border border-[#6D4E3B]/35"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-base text-[#4D3322] truncate">
                      {item.name}
                    </h3>
                    <p className="text-xs text-[#6E4F39] mt-0.5 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>

                <div className="shrink-0">
                  {active ? (
                    <span className="pixel-biscuit-tag-green inline-block px-2 py-0.5 text-xs font-bold whitespace-nowrap">
                      使用中
                    </span>
                  ) : owned ? (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        onEquip(item);
                      }}
                      className="pixel-biscuit-btn-brown px-2.5 py-0.5 text-xs font-bold whitespace-nowrap cursor-pointer"
                    >
                      立即切换
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={!affordable}
                      onClick={() => {
                        if (!affordable) return;
                        soundEngine.playBuy();
                        onBuyAndEquip(item);
                      }}
                      className={`flex items-center gap-1 px-2.5 py-0.5 text-xs font-bold whitespace-nowrap cursor-pointer tabular-nums ${
                        affordable ? 'pixel-biscuit-btn-green' : 'pixel-biscuit-btn-brown'
                      }`}
                    >
                      <PixelCoinIcon className="w-3.5 h-3.5" />
                      <span>{item.price} 购买</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
