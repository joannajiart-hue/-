import React, { useEffect, useRef, useState } from 'react';
import { renderHamsterPortrait } from '../engine/pixelRenderer';
import { BREED_LIST, HamsterBreedId } from '../types/game';
import { soundEngine } from '../utils/sound';
import { PixelCloseIcon } from './PixelIcons';

interface AdoptionModalProps {
  isOpen: boolean;
  isFirstTime: boolean;
  currentBreed: HamsterBreedId;
  currentName: string;
  onAdoptFresh: (breed: HamsterBreedId, name: string) => void;
  onSwitchBreedOrName?: (breed: HamsterBreedId, name: string) => void;
  onClose?: () => void;
}

const PRESET_NAMES = ['团子', '麻薯', '布丁', '奶糖', '花生', '年糕'];

const BreedPreviewCanvas: React.FC<{ breed: HamsterBreedId }> = ({ breed }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let rafId = 0;
    const render = (t: number) => {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          renderHamsterPortrait(ctx, breed, 48, t);
        }
      }
      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [breed]);

  return (
    <canvas
      ref={canvasRef}
      width={36}
      height={34}
      className="pixelated-canvas w-16 h-[60px] sm:w-20 sm:h-[76px] mx-auto"
    />
  );
};

export const AdoptionModal: React.FC<AdoptionModalProps> = ({
  isOpen,
  isFirstTime,
  currentBreed,
  currentName,
  onAdoptFresh,
  onSwitchBreedOrName,
  onClose,
}) => {
  const [selectedBreed, setSelectedBreed] = useState<HamsterBreedId>(currentBreed);
  const [name, setName] = useState<string>(currentName || '团子');

  useEffect(() => {
    if (isOpen) {
      setSelectedBreed(currentBreed);
      setName(currentName || '团子');
    }
  }, [isOpen, currentBreed, currentName]);

  if (!isOpen) return null;

  const cleanName = name.trim() || '团子';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-[#3D2819]/60"
      role="dialog"
      aria-modal="true"
      aria-labelledby="adoption-modal-title"
    >
      <div className="pixel-biscuit-panel relative w-[92vw] max-w-[92vw] sm:w-full sm:max-w-xl p-2 sm:p-3 text-[#4D3322] max-h-[88vh] overflow-y-auto">
        {!isFirstTime && onClose && (
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            aria-label="关闭弹窗"
            className="pixel-biscuit-btn absolute top-0 right-0 z-10 p-1 cursor-pointer"
          >
            <PixelCloseIcon className="w-4 h-4" />
          </button>
        )}

        <div className="pr-8 mb-3 sm:mb-4">
          <h2
            id="adoption-modal-title"
            className="font-pixel-display text-lg sm:text-2xl font-bold text-[#4D3322]"
          >
            {isFirstTime ? '欢迎来到仓鼠生态豪宅' : '重新领养 / 切换品种'}
          </h2>
          <p className="text-xs sm:text-sm text-[#6E4F39] mt-1">
            挑一只软乎乎的小鼠鼠，给它起个可爱的名字吧
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5 mb-3 sm:mb-4">
          {BREED_LIST.map((breed) => {
            const active = selectedBreed === breed.id;
            return (
              <button
                key={breed.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setSelectedBreed(breed.id);
                }}
                className={`min-w-0 w-full flex flex-col items-center p-1 sm:p-1.5 text-center cursor-pointer ${
                  active ? 'pixel-biscuit-btn-green' : 'pixel-biscuit-btn'
                }`}
              >
                <div className="w-full bg-[#F5E6CE] border-2 border-[#7D583F] py-0.5 sm:py-1 mb-1.5 sm:mb-2">
                  <BreedPreviewCanvas breed={breed.id} />
                </div>
                <span className="font-bold text-xs sm:text-sm text-[#4D3322] leading-tight">
                  {breed.name}
                </span>
                <span className="text-[10px] sm:text-[11px] text-[#5C412C] mt-0.5 sm:mt-1 leading-snug break-words">
                  {breed.tagline}
                </span>
              </button>
            );
          })}
        </div>

        <div className="pixel-biscuit-inset p-2 mb-3 sm:mb-4">
          <label
            htmlFor="hamster-name-input"
            className="block text-xs sm:text-sm font-bold text-[#4D3322] mb-1.5 sm:mb-2"
          >
            鼠鼠的名字
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <input
              id="hamster-name-input"
              type="text"
              maxLength={10}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="输入名字（最多10字）"
              className="w-full sm:w-auto sm:flex-1 min-w-0 sm:min-w-[180px] px-2.5 sm:px-3 py-1.5 sm:py-2 border-2 border-[#6D4E3B] bg-[#FAF0DF] text-[#4D3322] font-bold text-sm sm:text-base focus:outline-none focus:bg-[#FFF9EE]"
              style={{
                boxShadow: 'inset 0 2px 0 #C9A67D',
              }}
            />
            <div className="flex items-center gap-1.5 flex-wrap">
              {PRESET_NAMES.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setName(preset);
                  }}
                  className="pixel-biscuit-btn px-1.5 py-0.5 text-xs font-bold text-[#4D3322] whitespace-nowrap cursor-pointer"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>
        </div>

        {isFirstTime ? (
          <button
            type="button"
            onClick={() => {
              soundEngine.playBuy();
              onAdoptFresh(selectedBreed, cleanName);
            }}
            className="pixel-biscuit-btn-green w-full py-2 px-4 font-pixel-display text-lg font-bold tracking-wide whitespace-nowrap cursor-pointer"
          >
            开始养鼠
          </button>
        ) : (
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
            {onSwitchBreedOrName && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playPet();
                  onSwitchBreedOrName(selectedBreed, cleanName);
                }}
                className="pixel-biscuit-btn-green flex-1 py-1.5 px-2 sm:px-3 font-bold text-xs sm:text-sm whitespace-normal sm:whitespace-nowrap cursor-pointer"
              >
                切换品种与名字（保留进度）
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                soundEngine.playBuy();
                onAdoptFresh(selectedBreed, cleanName);
              }}
              className="pixel-biscuit-btn-brown flex-1 py-1.5 px-2 sm:px-3 font-bold text-xs sm:text-sm whitespace-normal sm:whitespace-nowrap cursor-pointer"
            >
              重新领养（体重30g开局）
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
