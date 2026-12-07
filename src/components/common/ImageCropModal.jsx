import React, { useEffect, useRef, useState } from 'react';
import { X, ZoomIn, ZoomOut, Check, Move } from 'lucide-react';

/**
 * Interactive Canvas Image Cropper & Preview Modal
 * Supports square/circular DP (1:1) and wide Cover Banner (16:6) cropping.
 */
export default function ImageCropModal({
  file,
  aspect = 1, // 1 for DP, 2.8 for cover
  circular = true,
  title = 'Crop & Preview Image',
  onCancel,
  onConfirm,
}) {
  const [imgSrc, setImgSrc] = useState(null);
  const [imgEl, setImgEl] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const containerRef = useRef(null);

  const previewWidth = aspect > 1.5 ? 360 : 260;
  const previewHeight = Math.round(previewWidth / aspect);

  useEffect(() => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setImgSrc(reader.result);
    reader.readAsDataURL(file);
  }, [file]);

  useEffect(() => {
    if (!imgSrc) return;
    const img = new Image();
    img.onload = () => {
      setImgEl(img);
      setZoom(1);
      setOffset({ x: 0, y: 0 });
    };
    img.src = imgSrc;
  }, [imgSrc]);

  const getBaseScale = () => {
    if (!imgEl) return 1;
    return Math.max(previewWidth / imgEl.width, previewHeight / imgEl.height);
  };

  const handlePointerDown = (e) => {
    setDragging(true);
    dragStart.current = { x: e.clientX - offset.x, y: e.clientY - offset.y };
  };

  const handlePointerMove = (e) => {
    if (!dragging) return;
    setOffset({
      x: e.clientX - dragStart.current.x,
      y: e.clientY - dragStart.current.y,
    });
  };

  const handlePointerUp = () => setDragging(false);

  const handleSave = () => {
    if (!imgEl) return;
    const outputW = aspect > 1.5 ? 900 : 400;
    const outputH = Math.round(outputW / aspect);
    const ratio = outputW / previewWidth;

    const canvas = document.createElement('canvas');
    canvas.width = outputW;
    canvas.height = outputH;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, outputW, outputH);

    const scale = getBaseScale() * zoom * ratio;
    const drawW = imgEl.width * scale;
    const drawH = imgEl.height * scale;
    const drawX = (outputW - drawW) / 2 + offset.x * ratio;
    const drawY = (outputH - drawH) / 2 + offset.y * ratio;

    ctx.drawImage(imgEl, drawX, drawY, drawW, drawH);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
    onConfirm(dataUrl);
  };

  const baseScale = getBaseScale();
  const displayW = imgEl ? imgEl.width * baseScale * zoom : previewWidth;
  const displayH = imgEl ? imgEl.height * baseScale * zoom : previewHeight;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
          <h3 className="text-base font-bold text-slate-900">{title}</h3>
          <button
            onClick={onCancel}
            className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100"
            aria-label="Close cropper"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5 flex flex-col items-center gap-4">
          <p className="flex items-center gap-1.5 text-xs text-slate-500">
            <Move className="h-3.5 w-3.5" /> Drag image to reposition, use slider to zoom
          </p>

          <div
            ref={containerRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            style={{ width: previewWidth, height: previewHeight }}
            className={`relative overflow-hidden bg-slate-900 select-none touch-none cursor-grab active:cursor-grabbing border-2 border-[#1877F2] shadow-inner ${
              circular ? 'rounded-full' : 'rounded-xl'
            }`}
          >
            {imgSrc && (
              <img
                src={imgSrc}
                alt="Crop preview"
                draggable={false}
                style={{
                  width: `${displayW}px`,
                  height: `${displayH}px`,
                  maxWidth: 'none',
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px))`,
                }}
              />
            )}
          </div>

          <div className="w-full flex items-center gap-3 px-2">
            <ZoomOut className="h-4 w-4 text-slate-500 shrink-0" />
            <input
              type="range"
              min="1"
              max="3"
              step="0.05"
              value={zoom}
              onChange={(e) => setZoom(parseFloat(e.target.value))}
              className="w-full accent-[#1877F2]"
            />
            <ZoomIn className="h-4 w-4 text-slate-500 shrink-0" />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 bg-slate-50 px-5 py-3">
          <button
            onClick={onCancel}
            className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-200/70"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1877F2] px-4 py-2 text-sm font-semibold text-white hover:bg-[#166FE5]"
          >
            <Check className="h-4 w-4" /> Save & Apply
          </button>
        </div>
      </div>
    </div>
  );
}
