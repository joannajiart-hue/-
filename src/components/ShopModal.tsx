import React, { useState } from 'react';
import {
  BeddingId,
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
  ownedBeddings: BeddingId[];
  ownedBottles: BottleId[];
  ownedToys: FloorToyId[];
  equipped: EquippedDecor;
  onBuyAndEquip: (item: ShopItem) => void;
  onEquipOrToggle: (item: ShopItem) => void;
  onClose: () => void;
}

const CATEGORY_LABELS: Array<{ id: ShopCategory; label: string }> = [
  { id: 'wallpaper', label: '墙面与风景' },
  { id: 'bedding', label: '地板与垫料' },
  { id: 'bottle', label: '水壶款式' },
  { id: 'toy', label: '地板玩具摆件' },
];

export const ShopModal: React.FC<ShopModalProps> = ({
  isOpen,
  coins,
  ownedWallpapers,
  ownedBeddings,
  ownedBottles,
  ownedToys,
  equipped,
  onBuyAndEquip,
  onEquipOrToggle,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<ShopCategory>('wallpaper');

  if (!isOpen) return null;

  const isOwned = (item: ShopItem): boolean => {
    if (item.category === 'wallpaper') {
      return ownedWallpapers.includes(item.id as WallpaperId);
    }
    if (item.category === 'bedding') {
      return ownedBeddings.includes(item.id as BeddingId);
    }
    if (item.category === 'bottle') {
      return ownedBottles.includes(item.id as BottleId);
    }
    return ownedToys.includes(item.id as FloorToyId);
  };

  const isActive = (item: ShopItem): boolean => {
    if (item.category === 'wallpaper') return equipped.wallpaper === item.id;
    if (item.category === 'bedding') return equipped.bedding === item.id;
    if (item.category === 'bottle') return equipped.bottle === item.id;
    return equipped.placedToys.includes(item.id as FloorToyId);
  };

  const filteredItems = SHOP_ITEMS.filter((it) => it.category === activeTab);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-[#3D2819]/60"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shop-modal-title"
    >
      <div className="pixel-biscuit-panel relative w-[92vw] max-w-[92vw] sm:w-full sm:max-w-xl p-2 sm:p-3 text-[#4D3322] max-h-[85vh] sm:max-h-[90vh] overflow-y-auto">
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

        <div className="flex flex-wrap items-center justify-between gap-3 pr-10 mb-3">
          <div>
            <h2
              id="shop-modal-title"
              className="font-pixel-display text-xl sm:text-2xl font-bold text-[#4D3322]"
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

        {/* 4 Category Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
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
                className={`py-1 px-1 sm:px-1.5 text-[11px] sm:text-sm font-bold whitespace-nowrap cursor-pointer ${
                  active ? 'pixel-biscuit-btn-green' : 'pixel-biscuit-btn'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {activeTab === 'toy' && (
          <p className="text-xs font-bold text-[#5C412C] mb-2.5 px-1">
            提示：地板玩具与摆件购买后可【同时摆放在豪宅不同角落】，点击“摆放中”可自由收起或重摆。
          </p>
        )}

        {/* Items List */}
        <div className="space-y-2.5">
          {filteredItems.map((item) => {
            const owned = isOwned(item);
            const active = isActive(item);
            const affordable = coins >= item.price;
            const isToy = item.category === 'toy';

            return (
              <div
                key={item.id}
                className="pixel-biscuit-inset flex items-center justify-between gap-2 sm:gap-3 p-1.5 sm:p-2"
              >
                <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 border-2 border-[#6D4E3B] bg-[#F5E6CE] p-1 shrink-0 grid grid-cols-2 gap-1">
                    {item.previewColors.slice(0, 4).map((hex, idx) => (
                      <span
                        key={idx}
                        className="block w-full h-full border border-[#6D4E3B]/35"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-sm sm:text-base text-[#4D3322] truncate">
                      {item.name}
                    </h3>
                    <p className="text-[11px] sm:text-xs text-[#6E4F39] mt-0.5 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>

                <div className="shrink-0">
                  {owned ? (
                    isToy ? (
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          onEquipOrToggle(item);
                        }}
                        className={`px-2.5 py-0.5 text-xs font-bold whitespace-nowrap cursor-pointer ${
                          active ? 'pixel-biscuit-btn-green' : 'pixel-biscuit-btn-brown'
                        }`}
                      >
                        {active ? '摆放中' : '摆出来'}
                      </button>
                    ) : active ? (
                      <span className="pixel-biscuit-tag-green inline-block px-2 py-0.5 text-xs font-bold whitespace-nowrap">
                        使用中
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          onEquipOrToggle(item);
                        }}
                        className="pixel-biscuit-btn-brown px-2.5 py-0.5 text-xs font-bold whitespace-nowrap cursor-pointer"
                      >
                        立即切换
                      </button>
                    )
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
