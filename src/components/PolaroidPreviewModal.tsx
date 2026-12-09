import React, { useEffect, useRef, useState } from 'react';
import {
  POLAROID_FILTER_OPTIONS,
  PolaroidDraft,
  PolaroidFilterId,
} from '../types/game';
import {
  buildPolaroidExports,
  downloadPolaroidAsPng,
  loadImageElement,
  POLAROID_H,
  POLAROID_W,
  renderPolaroidToCanvas,
} from '../utils/polaroidRenderer';
import { soundEngine } from '../utils/sound';
import { PixelCameraIcon, PixelCloseIcon } from './PixelIcons';

interface PolaroidPreviewModalProps {
  draft: PolaroidDraft | null;
  onSaveToAlbum: (thumbDataUrl: string, filter: PolaroidFilterId) => void;
  onClose: () => void;
}

export const PolaroidPreviewModal: React.FC<PolaroidPreviewModalProps> = ({
  draft,
  onSaveToAlbum,
  onClose,
}) => {
  const [filter, setFilter] = useState<PolaroidFilterId>('CREAM_ORIGINAL');
  const [savedCurrentFilter, setSavedCurrentFilter] = useState<boolean>(false);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const sourceImgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    if (!draft) return;
    setFilter('CREAM_ORIGINAL');
    setSavedCurrentFilter(false);
    sourceImgRef.current = null;

    let cancelled = false;
    loadImageElement(draft.sourceCanvasDataUrl)
      .then((img) => {
        if (cancelled) return;
        sourceImgRef.current = img;
        if (previewCanvasRef.current) {
          renderPolaroidToCanvas(
            previewCanvasRef.current,
            img,
            draft,
            'CREAM_ORIGINAL'
          );
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [draft]);

  useEffect(() => {
    if (!draft || !sourceImgRef.current || !previewCanvasRef.current) return;
    renderPolaroidToCanvas(
      previewCanvasRef.current,
      sourceImgRef.current,
      draft,
      filter
    );
  }, [draft, filter]);

  if (!draft) return null;

  const handleSave = async () => {
    soundEngine.playClean();
    const img =
      sourceImgRef.current ||
      (await loadImageElement(draft.sourceCanvasDataUrl));
    const { thumbDataUrl } = buildPolaroidExports(img, draft, filter);
    setSavedCurrentFilter(true);
    onSaveToAlbum(thumbDataUrl, filter);
  };

  const handleDownload = async () => {
    soundEngine.playClick();
    const img =
      sourceImgRef.current ||
      (await loadImageElement(draft.sourceCanvasDataUrl));
    const { fullPngDataUrl } = buildPolaroidExports(img, draft, filter);
    const stampSlug = draft.dateStr.replace(/\./g, '');
    await downloadPolaroidAsPng(
      fullPngDataUrl,
      `仓鼠豪宅拍立得-${draft.hamsterName}-${stampSlug}.png`
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-[#3D2819]/65"
      role="dialog"
      aria-modal="true"
      aria-labelledby="polaroid-preview-title"
    >
      <div className="pixel-biscuit-panel relative w-[92vw] max-w-[92vw] sm:w-full sm:max-w-md max-h-[90vh] overflow-y-auto p-2 sm:p-3 text-[#4D3322]">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onClose();
          }}
          aria-label="关闭洗片预览"
          className="pixel-biscuit-btn absolute top-0 right-0 z-10 p-1 cursor-pointer"
        >
          <PixelCloseIcon className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 pr-10 mb-2">
          <PixelCameraIcon className="w-6 h-6" />
          <div>
            <h2
              id="polaroid-preview-title"
              className="font-pixel-display text-lg sm:text-xl font-bold text-[#4D3322]"
            >
              照片洗出来啦！
            </h2>
            <p className="text-[11px] sm:text-xs text-[#6E4F39]">
              切换喜欢的复古滤镜后，可以收入相册或下载珍藏~
            </p>
          </div>
        </div>

        {/* Live Polaroid Canvas Frame */}
        <div className="pixel-biscuit-inset p-2 bg-[#DFBE95] flex items-center justify-center">
          <canvas
            ref={previewCanvasRef}
            width={POLAROID_W}
            height={POLAROID_H}
            className="w-full max-w-[260px] sm:max-w-[310px] h-auto block shadow-[2px_3px_0_rgba(77,51,34,0.28)]"
            aria-label="仓鼠拍立得洗片预览"
          />
        </div>

        {/* 4 Filter Switch Buttons */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 mt-2.5">
          {POLAROID_FILTER_OPTIONS.map((opt) => {
            const active = filter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setFilter(opt.id);
                  setSavedCurrentFilter(false);
                }}
                className={`py-1 px-1.5 text-xs font-bold whitespace-nowrap cursor-pointer ${
                  active ? 'pixel-biscuit-btn-green' : 'pixel-biscuit-btn'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* Bottom Action Buttons */}
        <div className="grid grid-cols-2 gap-2.5 mt-2.5">
          <button
            type="button"
            disabled={savedCurrentFilter}
            onClick={handleSave}
            className="pixel-biscuit-btn-green py-1.5 px-2 text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer"
          >
            {savedCurrentFilter ? '✓ 已收入相册' : '📌 收入相册'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="pixel-biscuit-btn-brown py-1.5 px-2 text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer"
          >
            💾 下载图片
          </button>
        </div>
      </div>
    </div>
  );
};
