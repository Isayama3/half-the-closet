import { useState, useRef } from 'react';
import { X, Upload, Sparkles, Check } from 'lucide-react';
import { CATEGORIES } from '../data/wardrobeData';
import { processUploadedImage } from '../utils/storage';
import {
  COLOR_OPTIONS,
  COLOR_META,
  detectDominantColorFromDataUrl,
} from '../utils/stylingEngine';

const STYLE_OPTIONS = ['Casual', 'Streetwear', 'Evening'];

export default function UploadModal({ isOpen, onClose, onAddItem }) {
  const [rawFile, setRawFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState('top');
  const [styles, setStyles] = useState(['Casual']);
  const [color, setColor] = useState('Cream');
  const [colorAutoDetected, setColorAutoDetected] = useState(false);
  const [removeBg, setRemoveBg] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  const handleFileSelected = async (file, shouldRemoveBg = removeBg) => {
    if (!file || !file.type.startsWith('image/')) {
      setError('Please upload a valid image file (PNG, JPG, or WebP).');
      return;
    }
    setError('');
    setRawFile(file);
    if (!name) {
      const cleanName = file.name
        .replace(/\.[^/.]+$/, '')
        .replace(/[-_]+/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());
      setName(cleanName);
    }
    setIsProcessing(true);
    try {
      const dataUrl = await processUploadedImage(file, shouldRemoveBg);
      setPreviewUrl(dataUrl);
      const detected = await detectDominantColorFromDataUrl(dataUrl);
      setColor(detected.color);
      setColorAutoDetected(true);
    } catch {
      setError('Could not process this image. Please try another photo.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleToggleRemoveBg = async () => {
    const next = !removeBg;
    setRemoveBg(next);
    if (rawFile) {
      await handleFileSelected(rawFile, next);
    }
  };

  const toggleStyle = (style) => {
    setStyles((prev) =>
      prev.includes(style)
        ? prev.length > 1
          ? prev.filter((s) => s !== style)
          : prev
        : [...prev, style]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!previewUrl) {
      setError('Please select a photo of your clothing item first.');
      return;
    }
    const newItem = {
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: name.trim() || 'My Wardrobe Piece',
      category,
      image: previewUrl,
      styles,
      color,
      tone: COLOR_META[color]?.tone || 'neutral',
      isLookbook: false,
      createdAt: Date.now(),
    };
    await onAddItem(newItem);
    // Reset form
    setRawFile(null);
    setPreviewUrl('');
    setName('');
    setCategory('top');
    setStyles(['Casual']);
    setColor('Cream');
    setColorAutoDetected(false);
    setRemoveBg(false);
    setError('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs">
      <div className="animate-fade-up relative w-full max-w-xl overflow-hidden rounded-3xl border border-[#EBE8E1] bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#EBE8E1] px-6 py-4">
          <div>
            <h2 className="font-editorial text-2xl font-semibold text-[#18181B]">
              Add to Your Closet
            </h2>
            <p className="text-xs text-[#71717A]">
              Upload a photo of your own piece to mix, match, and randomize outfits.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#71717A] transition-colors hover:bg-[#F4F2ED] hover:text-[#18181B]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="max-h-[82vh] overflow-y-auto p-6">
          {/* Dropzone / Preview */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              const file = e.dataTransfer.files?.[0];
              if (file) handleFileSelected(file);
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`group relative flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 transition-all ${
              dragActive
                ? 'border-[#18181B] bg-[#F4F2ED]'
                : 'border-[#DDD8CE] bg-[#FAF9F6] hover:border-[#A89F91]'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileSelected(file);
              }}
            />

            {previewUrl ? (
              <div className="flex flex-col items-center gap-3">
                <div
                  className="flex h-48 w-48 items-center justify-center rounded-xl p-3"
                  style={{
                    backgroundImage:
                      'radial-gradient(#E5E1D8 1px, transparent 1px)',
                    backgroundSize: '12px 12px',
                    backgroundColor: '#FFFFFF',
                  }}
                >
                  <img
                    src={previewUrl}
                    alt="Preview"
                    className="max-h-full max-w-full object-contain drop-shadow-xs"
                  />
                </div>
                <span className="text-xs font-medium text-[#71717A] underline underline-offset-4 group-hover:text-[#18181B]">
                  Click or drop to replace photo
                </span>
              </div>
            ) : (
              <div className="flex flex-col items-center py-4 text-center">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-xs">
                  <Upload className="h-5 w-5 text-[#18181B]" />
                </div>
                <p className="text-sm font-medium text-[#18181B]">
                  Drop your clothing photo here, or browse
                </p>
                <p className="mt-1 text-xs text-[#71717A]">
                  PNG, JPG, or WebP · Saved privately in your browser
                </p>
              </div>
            )}

            {isProcessing && (
              <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-white/80 backdrop-blur-[2px]">
                <span className="text-xs font-medium text-[#18181B]">Processing image...</span>
              </div>
            )}
          </div>

          {/* Smart background remover toggle */}
          {rawFile && (
            <div className="mt-3 flex items-center justify-between rounded-xl border border-[#EBE8E1] bg-[#FAF9F6] px-4 py-2.5">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#A89F91]" />
                <div>
                  <p className="text-xs font-medium text-[#18181B]">
                    Remove plain background
                  </p>
                  <p className="text-[11px] text-[#71717A]">
                    Works best for clothes photographed on a solid light wall or bed
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleToggleRemoveBg}
                className={`relative h-6 w-11 rounded-full transition-colors ${
                  removeBg ? 'bg-[#18181B]' : 'bg-[#D6D3CD]'
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                    removeBg ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          )}

          {/* Name */}
          <div className="mt-5">
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#52525B]">
              Piece Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Oversized Cream Blazer"
              className="w-full rounded-xl border border-[#E2DED6] bg-white px-3.5 py-2.5 text-sm text-[#18181B] outline-none transition-colors focus:border-[#18181B]"
            />
          </div>

          {/* Category */}
          <div className="mt-4">
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#52525B]">
              Category
            </label>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`rounded-xl border px-2.5 py-2 text-xs font-medium transition-all ${
                    category === cat.id
                      ? 'border-[#18181B] bg-[#18181B] text-white'
                      : 'border-[#E7E4DC] bg-white text-[#52525B] hover:border-[#A89F91]'
                  }`}
                >
                  {cat.singular}
                </button>
              ))}
            </div>
          </div>

          {/* Dominant Color */}
          <div className="mt-4">
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#52525B]">
                Dominant Color
              </label>
              {colorAutoDetected && (
                <span className="flex items-center gap-1 rounded-full bg-[#F4F2ED] px-2 py-0.5 text-[10px] font-medium text-[#71717A]">
                  <Sparkles className="h-2.5 w-2.5 text-[#A89F91]" />
                  Auto-detected
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {COLOR_OPTIONS.map((c) => {
                const active = color === c;
                const hex = COLOR_META[c]?.hex || '#E5E7EB';
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => {
                      setColor(c);
                      setColorAutoDetected(false);
                    }}
                    className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-all ${
                      active
                        ? 'border-[#18181B] bg-[#18181B] text-white'
                        : 'border-[#E7E4DC] bg-white text-[#52525B] hover:border-[#A89F91]'
                    }`}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full ring-1 ring-black/15"
                      style={{ backgroundColor: hex }}
                    />
                    <span>{c}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Styles */}
          <div className="mt-4">
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#52525B]">
              Fits These Styles
            </label>
            <div className="flex flex-wrap gap-2">
              {STYLE_OPTIONS.map((style) => {
                const active = styles.includes(style);
                return (
                  <button
                    key={style}
                    type="button"
                    onClick={() => toggleStyle(style)}
                    className={`flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all ${
                      active
                        ? 'border-[#18181B] bg-[#18181B] text-white'
                        : 'border-[#E7E4DC] bg-white text-[#52525B] hover:border-[#A89F91]'
                    }`}
                  >
                    {active && <Check className="h-3 w-3" />}
                    <span>{style}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <p className="mt-3 rounded-xl bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700">
              {error}
            </p>
          )}

          {/* Actions */}
          <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-[#EBE8E1] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full px-4 py-2 text-xs font-medium text-[#52525B] hover:bg-[#F4F2ED]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!previewUrl || isProcessing}
              className="rounded-full bg-[#18181B] px-5 py-2.5 text-xs font-medium text-white transition-all hover:bg-[#27272A] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Save to Closet
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
