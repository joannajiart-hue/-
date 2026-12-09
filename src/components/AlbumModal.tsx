import React, { useState } from 'react';
import {
  AlbumPhoto,
  MAX_ALBUM_PHOTOS,
  POLAROID_FILTER_OPTIONS,
} from '../types/game';
import { downloadPolaroidAsPng } from '../utils/polaroidRenderer';
import { soundEngine } from '../utils/sound';
import { PixelAlbumIcon, PixelCloseIcon } from './PixelIcons';

interface AlbumModalProps {
  isOpen: boolean;
  photos: AlbumPhoto[];
  onDeletePhoto: (id: string) => void;
  onClose: () => void;
}

const PIN_COLORS = ['#E54848', '#7FB842', '#F2B63D', '#E86A8D'];

function getFilterLabel(filterId: AlbumPhoto['filter']): string {
  return (
    POLAROID_FILTER_OPTIONS.find((opt) => opt.id === filterId)?.label ??
    '奶油原片'
  );
}

export const AlbumModal: React.FC<AlbumModalProps> = ({
  isOpen,
  photos,
  onDeletePhoto,
  onClose,
}) => {
  const [zoomedPhoto, setZoomedPhoto] = useState<AlbumPhoto | null>(null);

  if (!isOpen) return null;

  const handleDownload = async (photo: AlbumPhoto) => {
    soundEngine.playClick();
    const stampSlug = photo.dateStr.replace(/\./g, '');
    await downloadPolaroidAsPng(
      photo.thumbDataUrl,
      `仓鼠豪宅相册-${photo.hamsterName}-${stampSlug}.png`
    );
  };

  const handleDelete = (id: string) => {
    soundEngine.playClick();
    if (zoomedPhoto?.id === id) {
      setZoomedPhoto(null);
    }
    onDeletePhoto(id);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-[#3D2819]/65"
      role="dialog"
      aria-modal="true"
      aria-labelledby="album-modal-title"
    >
      <div className="pixel-biscuit-panel relative w-[92vw] max-w-[92vw] sm:w-full sm:max-w-2xl max-h-[88vh] overflow-y-auto p-2 sm:p-3 text-[#4D3322]">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setZoomedPhoto(null);
            onClose();
          }}
          aria-label="关闭软木板相册"
          className="pixel-biscuit-btn absolute top-0 right-0 z-10 p-1 cursor-pointer"
        >
          <PixelCloseIcon className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2.5 pr-10 mb-2.5">
          <PixelAlbumIcon className="w-6 h-6 sm:w-7 sm:h-7" />
          <div>
            <h2
              id="album-modal-title"
              className="font-pixel-display text-lg sm:text-2xl font-bold text-[#4D3322]"
            >
              软木板照片墙相册
            </h2>
            <p className="text-[11px] sm:text-xs text-[#6E4F39] tabular-nums">
              已收藏 {photos.length} / {MAX_ALBUM_PHOTOS} 张（点击照片可放大预览，超出时自动替换最早一张）
            </p>
          </div>
        </div>

        {/* Corkboard Photo Wall */}
        <div className="pixel-biscuit-inset pixel-corkboard-bg p-2.5 sm:p-4 max-h-[60vh] overflow-y-auto">
          {photos.length === 0 ? (
            <div className="py-12 px-4 text-center bg-[#FFF6E6]/85 border-2 border-[#7D5333] text-[#5C3D26]">
              <p className="font-pixel-display text-base sm:text-lg font-bold mb-1">
                软木板照片墙还是空空的呢~
              </p>
              <p className="text-xs leading-relaxed">
                快点击顶部【拍照】按钮，抓拍小仓鼠吃零食、露屁股睡觉或跑轮狂奔的可爱瞬间吧！
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
              {photos.map((photo, idx) => {
                const pinCol = PIN_COLORS[idx % PIN_COLORS.length];
                const tiltClass =
                  idx % 2 === 0
                    ? '-rotate-1 hover:rotate-0'
                    : 'rotate-1 hover:rotate-0';
                return (
                  <div
                    key={photo.id}
                    className={`relative bg-[#FDF8EE] border-2 border-[#785337] p-1.5 pt-3 shadow-[2px_3px_0_rgba(61,40,25,0.32)] transition-transform duration-150 ${tiltClass}`}
                  >
                    {/* Cute Pixel Thumbtack Pin */}
                    <span
                      aria-hidden="true"
                      className="absolute -top-2 left-1/2 -translate-x-1/2 w-3.5 h-3.5 border-2 border-[#4D3322] block"
                      style={{ backgroundColor: pinCol }}
                    />

                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setZoomedPhoto(photo);
                      }}
                      className="w-full block cursor-pointer focus:outline-none"
                      aria-label={`放大查看 ${photo.hamsterName} 的拍立得照片`}
                    >
                      <img
                        src={photo.thumbDataUrl}
                        alt={`${photo.hamsterName} ${photo.stampText} ${photo.dateStr}`}
                        className="w-full h-auto block border border-[#D4C0A5]"
                      />
                    </button>

                    <div className="mt-1.5 flex items-center justify-between gap-1 text-[10px] sm:text-[11px] font-bold text-[#6E4F39]">
                      <span className="truncate">{getFilterLabel(photo.filter)}</span>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleDownload(photo)}
                          className="px-1.5 py-0.5 bg-[#EBD3B0] hover:bg-[#E1C194] border border-[#6D4E3B] text-[#4D3322] cursor-pointer"
                          title="下载这张照片"
                        >
                          下载
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(photo.id)}
                          className="px-1.5 py-0.5 bg-[#F8D7D4] hover:bg-[#F3BEB8] border border-[#8E3F38] text-[#8E2B22] cursor-pointer"
                          title="删除这张照片"
                        >
                          删除
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Lightbox Enlarged Preview */}
      {zoomedPhoto && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-3 bg-[#2B1A0F]/80"
          onClick={() => {
            soundEngine.playClick();
            setZoomedPhoto(null);
          }}
        >
          <div
            className="pixel-biscuit-panel relative w-[88vw] max-w-[380px] p-2.5 sm:p-3 text-[#4D3322]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setZoomedPhoto(null);
              }}
              aria-label="关闭放大预览"
              className="pixel-biscuit-btn absolute top-0 right-0 z-10 p-1 cursor-pointer"
            >
              <PixelCloseIcon className="w-4 h-4" />
            </button>

            <div className="mb-2 pr-8 text-xs font-bold text-[#6E4F39]">
              {zoomedPhoto.hamsterName} · {getFilterLabel(zoomedPhoto.filter)} · {zoomedPhoto.dateStr}
            </div>

            <div className="pixel-biscuit-inset p-2 bg-[#DFBE95]">
              <img
                src={zoomedPhoto.thumbDataUrl}
                alt={`${zoomedPhoto.hamsterName} 拍立得大图`}
                className="w-full h-auto block shadow-[2px_3px_0_rgba(61,40,25,0.3)]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 mt-2.5">
              <button
                type="button"
                onClick={() => handleDownload(zoomedPhoto)}
                className="pixel-biscuit-btn-brown py-1.5 px-2 text-xs sm:text-sm font-bold cursor-pointer"
              >
                💾 下载 PNG
              </button>
              <button
                type="button"
                onClick={() => handleDelete(zoomedPhoto.id)}
                className="pixel-biscuit-btn py-1.5 px-2 text-xs sm:text-sm font-bold text-[#9C2F26] cursor-pointer"
              >
                🗑️ 删除照片
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
