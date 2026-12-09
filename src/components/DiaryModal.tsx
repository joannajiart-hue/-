import React from 'react';
import { BREED_PALETTES, DiaryEntry, HamsterBreedId } from '../types/game';
import { soundEngine } from '../utils/sound';
import { PixelCloseIcon, PixelDiaryIcon } from './PixelIcons';

interface DiaryModalProps {
  isOpen: boolean;
  hamsterName: string;
  breed: HamsterBreedId;
  entries: DiaryEntry[];
  onClose: () => void;
}

export const DiaryModal: React.FC<DiaryModalProps> = ({
  isOpen,
  hamsterName,
  breed,
  entries,
  onClose,
}) => {
  if (!isOpen) return null;

  const breedName = BREED_PALETTES[breed].name;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-[#3D2819]/60"
      role="dialog"
      aria-modal="true"
      aria-labelledby="diary-modal-title"
    >
      <div className="pixel-biscuit-panel relative w-[92vw] max-w-[92vw] sm:w-full sm:max-w-lg max-h-[85vh] overflow-y-auto p-2 sm:p-3 text-[#4D3322]">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onClose();
          }}
          aria-label="关闭日记本"
          className="pixel-biscuit-btn absolute top-0 right-0 z-10 p-1 cursor-pointer"
        >
          <PixelCloseIcon className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2.5 pr-10 mb-3">
          <PixelDiaryIcon className="w-7 h-7" />
          <div>
            <h2
              id="diary-modal-title"
              className="font-pixel-display text-xl sm:text-2xl font-bold text-[#4D3322]"
            >
              {hamsterName}的秘密日记本
            </h2>
            <p className="text-xs text-[#6E4F39]">
              {breedName}的悄悄话 · 仅保留最新 20 条心声
            </p>
          </div>
        </div>

        {/* Vintage kraft paper / parchment diary body */}
        <div
          className="pixel-biscuit-inset p-2.5 max-h-[52vh] sm:max-h-[58vh] overflow-y-auto space-y-2"
          style={{
            backgroundColor: '#F3DFC1',
          }}
        >
          {entries.length === 0 ? (
            <div className="py-10 text-center text-sm text-[#7A5940]">
              <p className="font-bold mb-1">日记本还是空白的呢~</p>
              <p className="text-xs">
                试着摸摸鼠鼠、喂它吃饱、带它跑轮或清理便便，它会偷偷记下心情哦！
              </p>
            </div>
          ) : (
            entries.map((entry, idx) => (
              <article
                key={entry.id}
                className="px-2.5 py-2 border-b-2 border-dashed border-[#C7A178] last:border-b-0 bg-[#FAF0DF]/75"
              >
                <div className="flex items-baseline gap-2">
                  <span className="text-[11px] font-bold text-[#8A5B32] tabular-nums shrink-0">
                    [{entry.timestamp}]
                  </span>
                  {idx === 0 && (
                    <span className="text-[11px] font-bold text-[#B84A39] shrink-0">
                      · 最新
                    </span>
                  )}
                </div>
                <p className="text-sm text-[#4D3322] mt-1 leading-relaxed">
                  {entry.text}
                </p>
              </article>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
