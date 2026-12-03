import { useState, useMemo } from 'react';
import {
  Shuffle,
  Lock,
  Unlock,
  ChevronLeft,
  ChevronRight,
  Bookmark,
  Plus,
  Check,
  X,
  Eye,
  EyeOff,
  Sparkles,
  RotateCcw,
  User,
  LayoutGrid,
  Layers,
  Columns2,
  Wand2,
  Crosshair,
} from 'lucide-react';
import { CATEGORIES, STYLES } from '../data/wardrobeData';
import {
  evaluateOutfitMatch,
  generateOutfitAroundPiece,
  getOutfitSignature,
} from '../utils/stylingEngine';

const SAVE_STYLE_OPTIONS = ['Casual', 'Streetwear', 'Evening'];

const SOURCE_OPTIONS = [
  { id: 'all', label: 'All Pieces' },
  { id: 'lookbook', label: 'Lookbook' },
  { id: 'custom', label: 'My Uploads' },
];

// Top-to-bottom anatomical order for the docked mannequin slot controls
const ANATOMICAL_ORDER = ['accessory', 'outerwear', 'top', 'bottom', 'shoes'];

// Calibrated per-item proportions on the 340x640 mannequin stage
const ITEM_FIT_TUNING = {
  // Tops
  'white-scoop-tank': { top: 118, width: 114, offsetX: 0 },
  'blue-pinstripe-cami': { top: 118, width: 122, offsetX: -14 },
  'black-square-longsleeve': { top: 114, width: 188, offsetX: 0 },
  'white-balloon-shirt': { top: 110, width: 222, offsetX: 0 },

  // Outerwear
  'black-leather-jacket': { top: 100, width: 214, offsetX: 0 },
  'brown-leather-jacket': { top: 98, width: 216, offsetX: 0 },
  'cream-ruffled-cardigan': { top: 108, width: 204, offsetX: 0 },

  // Bottoms
  'blue-wide-jeans': { top: 230, width: 190, offsetX: 0 },
  'black-wide-jeans': { top: 230, width: 152, offsetX: -19 },
  'cream-lace-pants': { top: 230, width: 192, offsetX: 0 },
  'brown-speckled-skirt': { top: 230, width: 156, offsetX: 0 },

  // Shoes
  'cream-chunky-sneakers': { top: 520, width: 102, offsetX: 0 },
  'black-bow-flats': { top: 516, width: 62, offsetX: 0 },
};

function getAccessoryType(piece) {
  if (!piece) return 'other';
  const haystack = `${piece.id || ''} ${piece.name || ''}`.toLowerCase();
  if (
    haystack.includes('sunglass') ||
    haystack.includes('shades') ||
    haystack.includes('glasses')
  ) {
    return 'sunglasses';
  }
  if (haystack.includes('earring')) {
    return 'earrings';
  }
  return 'other';
}

function MannequinSilhouette() {
  return (
    <svg
      viewBox="0 0 340 640"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full select-none"
    >
      <defs>
        <linearGradient id="mannequinTone" x1="170" y1="36" x2="170" y2="575" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E6E1D7" />
          <stop offset="55%" stopColor="#DFD9CD" />
          <stop offset="100%" stopColor="#D7D0C3" />
        </linearGradient>
        <radialGradient id="floorShadow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#18181B" stopOpacity="0.16" />
          <stop offset="60%" stopColor="#18181B" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#18181B" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Subtle floor shadow */}
      <ellipse cx="170" cy="592" rx="84" ry="12" fill="url(#floorShadow)" />

      {/* Head */}
      <ellipse
        cx="170"
        cy="64"
        rx="21"
        ry="27"
        fill="url(#mannequinTone)"
        stroke="#CFC8BA"
        strokeWidth="1"
      />

      {/* Neck & Collarbone */}
      <path
        d="M161 88 C161 98, 160 107, 155 113 L185 113 C180 107, 179 98, 179 88 Z"
        fill="url(#mannequinTone)"
      />

      {/* Torso, Shoulders, Arms & Hips */}
      <path
        d="M155 112
           C142 114, 125 118, 118 126
           C112 133, 108 158, 103 196
           C99 224, 96 252, 94 274
           C93 283, 98 287, 103 285
           C107 283, 109 272, 112 248
           C116 218, 121 178, 126 154
           C129 178, 134 210, 137 234
           C133 250, 121 268, 121 292
           C121 312, 127 338, 131 384
           C135 426, 138 478, 141 528
           C141 538, 138 552, 136 564
           C135 570, 144 574, 152 572
           C158 570, 159 556, 158 532
           C158 486, 161 428, 165 376
           C167 346, 168 320, 170 306
           C172 320, 173 346, 175 376
           C179 428, 182 486, 182 532
           C181 556, 182 570, 188 572
           C196 574, 205 570, 204 564
           C202 552, 199 538, 199 528
           C202 478, 205 426, 209 384
           C213 338, 219 312, 219 292
           C219 268, 207 250, 203 234
           C206 210, 211 178, 214 154
           C219 178, 224 218, 228 248
           C231 272, 233 283, 237 285
           C242 287, 247 283, 246 274
           C244 252, 241 224, 237 196
           C232 158, 228 133, 222 126
           C215 118, 198 114, 185 112 Z"
        fill="url(#mannequinTone)"
        stroke="#CFC8BA"
        strokeWidth="1"
        strokeLinejoin="round"
      />

      {/* Minimal editorial croquis center guideline */}
      <line
        x1="170"
        y1="118"
        x2="170"
        y2="296"
        stroke="#C8C0B1"
        strokeWidth="0.75"
        strokeDasharray="3 4"
        opacity="0.65"
      />
    </svg>
  );
}

export default function OutfitStudio({
  items,
  outfit,
  onChangeOutfit,
  anchorPieceId,
  onAnchorChange,
  activeOutfitMeta,
  onClearMeta,
  onSaveOutfit,
  onOpenUpload,
}) {
  const [viewMode, setViewMode] = useState('on-body'); // 'on-body' | 'flat-lay'
  const [outerwearMode, setOuterwearMode] = useState('layered'); // 'layered' | 'side-by-side'
  const [pickerClickMode, setPickerClickMode] = useState('anchor'); // 'anchor' | 'swap'
  const [styleFilter, setStyleFilter] = useState('All');
  const [sourceFilter, setSourceFilter] = useState('all');
  const [lockedSlots, setLockedSlots] = useState({
    top: false,
    outerwear: false,
    bottom: false,
    shoes: false,
    accessory: false,
  });
  const [pickerCategory, setPickerCategory] = useState('top');
  const [isSaving, setIsSaving] = useState(false);
  const [saveTitle, setSaveTitle] = useState('');
  const [saveStyle, setSaveStyle] = useState('Casual');
  const [saveNote, setSaveNote] = useState('');
  const [isShuffling, setIsShuffling] = useState(false);

  const itemsById = useMemo(() => {
    const map = new Map();
    for (const item of items) {
      map.set(item.id, item);
    }
    return map;
  }, [items]);

  const filteredByCategory = useMemo(() => {
    const grouped = {
      top: [],
      outerwear: [],
      bottom: [],
      shoes: [],
      accessory: [],
    };
    for (const item of items) {
      if (sourceFilter === 'lookbook' && !item.isLookbook) continue;
      if (sourceFilter === 'custom' && item.isLookbook) continue;
      if (styleFilter !== 'All' && !item.styles.includes(styleFilter)) continue;
      if (grouped[item.category]) {
        grouped[item.category].push(item);
      }
    }
    return grouped;
  }, [items, styleFilter, sourceFilter]);

  const allByCategory = useMemo(() => {
    const grouped = {
      top: [],
      outerwear: [],
      bottom: [],
      shoes: [],
      accessory: [],
    };
    for (const item of items) {
      if (grouped[item.category]) {
        grouped[item.category].push(item);
      }
    }
    return grouped;
  }, [items]);

  const lockedCount = Object.values(lockedSlots).filter(Boolean).length;

  const toggleLock = (slotId) => {
    setLockedSlots((prev) => ({ ...prev, [slotId]: !prev[slotId] }));
  };

  const unlockAll = () => {
    setLockedSlots({
      top: false,
      outerwear: false,
      bottom: false,
      shoes: false,
      accessory: false,
    });
  };

  const getPoolForSlot = (slotId) => {
    const filtered = filteredByCategory[slotId] || [];
    if (filtered.length > 0) return filtered;
    return allByCategory[slotId] || [];
  };

  const handleCycleSlot = (slotId, direction) => {
    const pool = getPoolForSlot(slotId);
    if (pool.length === 0) return;

    const currentId = outfit[slotId];
    const currentIndex = pool.findIndex((item) => item.id === currentId);

    let nextIndex;
    if (currentIndex === -1) {
      nextIndex = direction > 0 ? 0 : pool.length - 1;
    } else {
      nextIndex = (currentIndex + direction + pool.length) % pool.length;
    }

    const nextPiece = pool[nextIndex];
    onChangeOutfit({ ...outfit, [slotId]: nextPiece.id });
    if (anchorPieceId && anchorPieceId === currentId) {
      onAnchorChange(null);
    }
    if (activeOutfitMeta) onClearMeta();
  };

  const handleToggleOptional = (slotId) => {
    if (outfit[slotId]) {
      if (anchorPieceId === outfit[slotId]) onAnchorChange(null);
      onChangeOutfit({ ...outfit, [slotId]: null });
    } else {
      const pool = getPoolForSlot(slotId);
      if (pool.length > 0) {
        onChangeOutfit({ ...outfit, [slotId]: pool[0].id });
      }
    }
    if (activeOutfitMeta) onClearMeta();
  };

  const handleBuildAroundPiece = (piece) => {
    if (!piece) return;
    setIsShuffling(true);
    setTimeout(() => setIsShuffling(false), 240);

    const prevSig = getOutfitSignature(outfit);
    const result = generateOutfitAroundPiece(piece, items, {
      currentOutfit: outfit,
      lockedSlots,
      styleFilter,
      sourceFilter,
      previousSignature: prevSig,
    });

    onAnchorChange(piece.id);
    onChangeOutfit(result.pieces);
    if (activeOutfitMeta) onClearMeta();
  };

  const handleSelectPiece = (categoryId, pieceId) => {
    if (pieceId === null) {
      if (anchorPieceId && anchorPieceId === outfit[categoryId]) {
        onAnchorChange(null);
      }
      onChangeOutfit({ ...outfit, [categoryId]: null });
      if (activeOutfitMeta) onClearMeta();
      return;
    }

    const chosen = itemsById.get(pieceId);
    if (pickerClickMode === 'anchor' && chosen) {
      handleBuildAroundPiece(chosen);
      return;
    }

    if (anchorPieceId && outfit[categoryId] === anchorPieceId && pieceId !== anchorPieceId) {
      onAnchorChange(null);
    }
    onChangeOutfit({ ...outfit, [categoryId]: pieceId });
    if (activeOutfitMeta) onClearMeta();
  };

  const handleRandomize = () => {
    setIsShuffling(true);
    setTimeout(() => setIsShuffling(false), 240);

    const pickRandom = (pool, currentId, allowNone = false, includeChance = 0.65) => {
      if (pool.length === 0) return allowNone ? null : currentId;
      if (allowNone && Math.random() > includeChance) {
        return null;
      }
      if (pool.length === 1) return pool[0].id;
      const alternatives = pool.filter((item) => item.id !== currentId);
      const source = alternatives.length > 0 ? alternatives : pool;
      return source[Math.floor(Math.random() * source.length)].id;
    };

    const next = { ...outfit };

    for (const cat of CATEGORIES) {
      if (lockedSlots[cat.id]) continue;
      const filteredPool = filteredByCategory[cat.id] || [];
      const fallbackPool = allByCategory[cat.id] || [];
      const pool = filteredPool.length > 0 ? filteredPool : fallbackPool;

      if (cat.optional) {
        const chance = cat.id === 'outerwear' ? 0.65 : 0.5;
        next[cat.id] = pickRandom(pool, outfit[cat.id], true, chance);
      } else {
        next[cat.id] = pickRandom(pool, outfit[cat.id], false);
      }
    }

    onAnchorChange(null);
    onChangeOutfit(next);
    if (activeOutfitMeta) onClearMeta();
  };

  const handleOpenSaveForm = () => {
    if (!isSaving) {
      setSaveTitle(activeOutfitMeta?.title ? `${activeOutfitMeta.title} Remix` : '');
      setSaveStyle(
        styleFilter !== 'All'
          ? styleFilter
          : activeOutfitMeta?.style || 'Casual'
      );
      setSaveNote(activeOutfitMeta?.tip || '');
    }
    setIsSaving((prev) => !prev);
  };

  const handleSaveSubmit = (e) => {
    e.preventDefault();
    const trimmedTitle = saveTitle.trim() || 'Untitled Studio Look';
    onSaveOutfit({
      id: `saved-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: trimmedTitle,
      style: saveStyle,
      tip: saveNote.trim() || 'Curated in the Outfit Studio.',
      pieces: { ...outfit },
      createdAt: Date.now(),
    });
    setIsSaving(false);
    setSaveTitle('');
    setSaveNote('');
  };

  const topPiece = outfit.top ? itemsById.get(outfit.top) : null;
  const outerwearPiece = outfit.outerwear ? itemsById.get(outfit.outerwear) : null;
  const bottomPiece = outfit.bottom ? itemsById.get(outfit.bottom) : null;
  const shoesPiece = outfit.shoes ? itemsById.get(outfit.shoes) : null;
  const accessoryPiece = outfit.accessory ? itemsById.get(outfit.accessory) : null;
  const anchorPiece = anchorPieceId ? itemsById.get(anchorPieceId) : null;

  const matchEvaluation = useMemo(
    () =>
      evaluateOutfitMatch({
        top: topPiece,
        outerwear: outerwearPiece,
        bottom: bottomPiece,
        shoes: shoesPiece,
        accessory: accessoryPiece,
      }),
    [topPiece, outerwearPiece, bottomPiece, shoesPiece, accessoryPiece]
  );

  const renderOnBodyStage = () => {
    const topFit = (topPiece && ITEM_FIT_TUNING[topPiece.id]) || {
      top: 114,
      width: 158,
      offsetX: 0,
    };
    const outerFit = (outerwearPiece && ITEM_FIT_TUNING[outerwearPiece.id]) || {
      top: 102,
      width: 210,
      offsetX: 0,
    };
    const bottomFit = (bottomPiece && ITEM_FIT_TUNING[bottomPiece.id]) || {
      top: 230,
      width: 184,
      offsetX: 0,
    };
    const shoesFit = (shoesPiece && ITEM_FIT_TUNING[shoesPiece.id]) || {
      top: 520,
      width: 88,
      offsetX: 0,
    };
    const accType = getAccessoryType(accessoryPiece);

    return (
      <div className="relative isolate flex min-h-[600px] items-center justify-center overflow-hidden rounded-2xl border border-[#EBE8E1] bg-gradient-to-b from-[#FAF9F6] via-[#F4F1EB] to-[#EDE9E0] px-2 py-4 sm:min-h-[645px]">
        {/* Top-left subtle stage label */}
        <div className="pointer-events-none absolute top-3.5 left-3.5 z-30 flex items-center gap-1.5 rounded-full bg-white/85 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#71717A] ring-1 ring-[#E7E4DC] backdrop-blur-xs">
          <User className="h-3 w-3 text-[#A89F91]" />
          <span>On-Body Fit</span>
        </div>

        {/* Top-right Layered vs Side-by-Side outerwear toggle */}
        {outerwearPiece && (
          <div className="absolute top-3 right-3 z-30 inline-flex rounded-full border border-[#E7E4DC] bg-white/90 p-0.5 text-[10px] shadow-2xs backdrop-blur-xs">
                <button
                  type="button"
                  onClick={() => setOuterwearMode('layered')}
                  title="Layer outerwear directly over top"
                  className={`flex items-center gap-1 rounded-full px-2.5 py-1 font-semibold transition-colors ${
                    outerwearMode === 'layered'
                      ? 'bg-[#18181B] text-white'
                      : 'text-[#52525B] hover:text-[#18181B]'
                  }`}
                >
                  <Layers className="h-3 w-3" />
                  <span>Layered</span>
                </button>
                <button
                  type="button"
                  onClick={() => setOuterwearMode('side-by-side')}
                  title="Move outerwear aside to peek at top underneath"
                  className={`flex items-center gap-1 rounded-full px-2.5 py-1 font-semibold transition-colors ${
                    outerwearMode === 'side-by-side'
                      ? 'bg-[#18181B] text-white'
                      : 'text-[#52525B] hover:text-[#18181B]'
                  }`}
                >
                  <Columns2 className="h-3 w-3" />
                  <span>Side-by-Side</span>
                </button>
              </div>
            )}

            {/* Fixed-proportion 340x640 Mannequin Coordinate Box */}
            <div className="relative h-[615px] w-[330px] shrink-0 sm:h-[640px] sm:w-[340px]">
              <MannequinSilhouette />

              {/* SHOES (z-10) */}
              {shoesPiece && (
                <button
                  type="button"
                  onClick={() => setPickerCategory('shoes')}
                  title={`Shoes: ${shoesPiece.name}`}
                  style={{
                    top: `${shoesFit.top}px`,
                    width: `${shoesFit.width}px`,
                    left: `calc(50% + ${shoesFit.offsetX}px)`,
                  }}
                  className={`absolute z-10 -translate-x-1/2 cursor-pointer transition-all duration-300 hover:scale-[1.04] ${
                    isShuffling && !lockedSlots.shoes ? 'scale-95 opacity-60' : 'opacity-100'
                  }`}
                >
                  <img
                    src={shoesPiece.image}
                    alt={shoesPiece.name}
                    className="h-auto max-h-[104px] w-full object-contain drop-shadow-[0_6px_8px_rgba(24,24,27,0.18)]"
                  />
                </button>
              )}

              {/* TOP (z-10) */}
              {topPiece && (
                <button
                  type="button"
                  onClick={() => setPickerCategory('top')}
                  title={`Top: ${topPiece.name}`}
                  style={{
                    top: `${topFit.top}px`,
                    width: `${topFit.width}px`,
                    left: `calc(50% + ${topFit.offsetX}px)`,
                  }}
                  className={`absolute z-10 -translate-x-1/2 cursor-pointer transition-all duration-300 hover:brightness-[0.98] ${
                    isShuffling && !lockedSlots.top ? 'scale-95 opacity-60' : 'opacity-100'
                  }`}
                >
                  <img
                    src={topPiece.image}
                    alt={topPiece.name}
                    className="h-auto max-h-[175px] w-full object-contain drop-shadow-[0_4px_6px_rgba(24,24,27,0.08)]"
                  />
                </button>
              )}

              {/* BOTTOM (z-[15] — high-waisted overlap over top hem) */}
              {bottomPiece && (
                <button
                  type="button"
                  onClick={() => setPickerCategory('bottom')}
                  title={`Bottom: ${bottomPiece.name}`}
                  style={{
                    top: `${bottomFit.top}px`,
                    width: `${bottomFit.width}px`,
                    left: `calc(50% + ${bottomFit.offsetX}px)`,
                  }}
                  className={`absolute z-[15] -translate-x-1/2 cursor-pointer transition-all duration-300 hover:brightness-[0.98] ${
                    isShuffling && !lockedSlots.bottom ? 'scale-95 opacity-60' : 'opacity-100'
                  }`}
                >
                  <img
                    src={bottomPiece.image}
                    alt={bottomPiece.name}
                    className="h-auto max-h-[305px] w-full object-contain drop-shadow-[0_6px_10px_rgba(24,24,27,0.12)]"
                  />
                </button>
              )}

              {/* OUTERWEAR (z-20 — layered directly over top, or shifted side-by-side) */}
              {outerwearPiece && (
                <button
                  type="button"
                  onClick={() => setPickerCategory('outerwear')}
                  title={`Outerwear: ${outerwearPiece.name}`}
                  style={{
                    top:
                      outerwearMode === 'layered'
                        ? `${outerFit.top}px`
                        : `${outerFit.top + 14}px`,
                    width: `${outerFit.width}px`,
                    left:
                      outerwearMode === 'layered'
                        ? `calc(50% + ${outerFit.offsetX}px)`
                        : 'calc(50% + 106px)',
                  }}
                  className={`absolute z-20 -translate-x-1/2 cursor-pointer transition-all duration-300 ${
                    outerwearMode === 'side-by-side'
                      ? 'scale-[0.62] hover:scale-[0.66]'
                      : 'scale-100 hover:scale-[1.015]'
                  } ${
                    isShuffling && !lockedSlots.outerwear ? 'opacity-55' : 'opacity-100'
                  }`}
                >
                  <img
                    src={outerwearPiece.image}
                    alt={outerwearPiece.name}
                    className="h-auto max-h-[235px] w-full object-contain drop-shadow-[0_12px_16px_rgba(24,24,27,0.18)]"
                  />
                  {outerwearMode === 'side-by-side' && (
                    <span className="mt-1 inline-block rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold text-[#18181B] shadow-xs ring-1 ring-[#E7E4DC]">
                      Outerwear Layer
                    </span>
                  )}
                </button>
              )}

              {/* ACCESSORY (z-30) */}
              {accessoryPiece && accType === 'sunglasses' && (
                <button
                  type="button"
                  onClick={() => setPickerCategory('accessory')}
                  title={`Accessory: ${accessoryPiece.name}`}
                  style={{ top: '48px', width: '56px', left: '50%' }}
                  className={`absolute z-30 -translate-x-1/2 cursor-pointer transition-all duration-300 hover:scale-110 ${
                    isShuffling && !lockedSlots.accessory ? 'opacity-50' : 'opacity-100'
                  }`}
                >
                  <img
                    src={accessoryPiece.image}
                    alt={accessoryPiece.name}
                    className="h-auto w-full object-contain drop-shadow-[0_3px_4px_rgba(24,24,27,0.22)]"
                  />
                </button>
              )}

              {accessoryPiece && accType === 'earrings' && (
                <>
                  {/* Subtle on-ear placement */}
                  <button
                    type="button"
                    onClick={() => setPickerCategory('accessory')}
                    title={`Accessory: ${accessoryPiece.name}`}
                    style={{ top: '48px', width: '68px', left: '50%' }}
                    className={`absolute z-30 -translate-x-1/2 cursor-pointer transition-all duration-300 hover:scale-110 ${
                      isShuffling && !lockedSlots.accessory ? 'opacity-50' : 'opacity-100'
                    }`}
                  >
                    <img
                      src={accessoryPiece.image}
                      alt={accessoryPiece.name}
                      className="h-auto w-full object-contain drop-shadow-[0_3px_5px_rgba(24,24,27,0.18)]"
                    />
                  </button>
                  {/* Editorial detail callout badge */}
                  <button
                    type="button"
                    onClick={() => setPickerCategory('accessory')}
                    className="absolute top-[52px] left-3 z-30 flex items-center gap-1.5 rounded-full border border-[#E7E4DC] bg-white/90 py-1 pr-2.5 pl-1.5 shadow-xs backdrop-blur-xs transition-transform hover:scale-105"
                  >
                    <img
                      src={accessoryPiece.image}
                      alt={accessoryPiece.name}
                      className="h-6 w-6 object-contain"
                    />
                    <span className="max-w-[76px] truncate text-[10px] font-medium text-[#18181B]">
                      Earrings
                    </span>
                  </button>
                </>
              )}

              {accessoryPiece && accType === 'other' && (
                <button
                  type="button"
                  onClick={() => setPickerCategory('accessory')}
                  title={`Accessory: ${accessoryPiece.name}`}
                  className={`absolute top-[58px] right-3 z-30 flex flex-col items-center rounded-2xl border border-[#E7E4DC] bg-white/90 p-2 shadow-xs backdrop-blur-xs transition-all duration-300 hover:scale-105 ${
                    isShuffling && !lockedSlots.accessory ? 'opacity-50' : 'opacity-100'
                  }`}
                >
                  <img
                    src={accessoryPiece.image}
                    alt={accessoryPiece.name}
                    className="h-14 w-14 object-contain"
                  />
                  <span className="mt-1 max-w-[68px] truncate text-[9px] font-semibold uppercase tracking-wider text-[#71717A]">
                    Accent
                  </span>
                </button>
              )}
            </div>
      </div>
    );
  };

  const renderFlatLaySlotCard = (slotId, heightClass = 'h-48 sm:h-52') => {
    const cat = CATEGORIES.find((c) => c.id === slotId);
    const pieceId = outfit[slotId];
    const piece = pieceId ? itemsById.get(pieceId) : null;
    const isLocked = lockedSlots[slotId];
    const isSelectedCategory = pickerCategory === slotId;
    const pool = getPoolForSlot(slotId);

    return (
      <div
        key={slotId}
        className={`group flex flex-col overflow-hidden rounded-2xl border bg-white transition-all ${
          isSelectedCategory
            ? 'border-[#18181B] shadow-sm'
            : 'border-[#EBE8E1] hover:border-[#CFC9BE]'
        }`}
      >
        <div className="flex items-center justify-between gap-2 border-b border-[#F2EFE9] px-3.5 py-2.5">
          <button
            type="button"
            onClick={() => setPickerCategory(slotId)}
            className="flex items-center gap-1.5 text-left"
          >
            <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A89F91]">
              {cat.singular}
            </span>
            {cat.optional && (
              <span className="rounded-full bg-[#F4F2ED] px-1.5 py-0.5 text-[9px] font-medium text-[#71717A]">
                Optional
              </span>
            )}
          </button>

          <div className="flex items-center gap-1">
            {cat.optional && (
              <button
                type="button"
                onClick={() => handleToggleOptional(slotId)}
                disabled={!piece && pool.length === 0}
                title={
                  piece
                    ? `Remove ${cat.singular.toLowerCase()}`
                    : `Include ${cat.singular.toLowerCase()}`
                }
                className={`flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-medium transition-colors ${
                  piece
                    ? 'bg-[#F4F2ED] text-[#52525B] hover:bg-[#EAE6DE] hover:text-[#18181B]'
                    : 'bg-[#18181B] text-white hover:bg-[#27272A] disabled:opacity-40'
                }`}
              >
                {piece ? (
                  <>
                    <EyeOff className="h-3 w-3" />
                    <span>None</span>
                  </>
                ) : (
                  <>
                    <Eye className="h-3 w-3" />
                    <span>Include</span>
                  </>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={() => toggleLock(slotId)}
              title={isLocked ? 'Unlock piece for randomize' : 'Lock piece during randomize'}
              className={`flex h-6 w-6 items-center justify-center rounded-full transition-colors ${
                isLocked
                  ? 'bg-[#18181B] text-white'
                  : 'text-[#71717A] hover:bg-[#F4F2ED] hover:text-[#18181B]'
              }`}
            >
              {isLocked ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setPickerCategory(slotId)}
          className={`relative flex ${heightClass} w-full items-center justify-center bg-[#F6F4EF] p-5 transition-colors`}
        >
          {piece ? (
            <>
              <img
                src={piece.image}
                alt={piece.name}
                className={`max-h-full max-w-full object-contain drop-shadow-xs transition-all duration-300 group-hover:scale-105 ${
                  isShuffling && !isLocked ? 'scale-95 opacity-60' : 'scale-100 opacity-100'
                }`}
              />
              {!piece.isLookbook && (
                <span className="absolute bottom-2 left-2.5 rounded-full bg-[#18181B]/85 px-2 py-0.5 text-[9px] font-semibold tracking-wide text-white">
                  Uploaded
                </span>
              )}
              {isLocked && (
                <span className="absolute right-2.5 bottom-2 flex items-center gap-1 rounded-full bg-white/90 px-2 py-0.5 text-[9px] font-semibold text-[#18181B] ring-1 ring-[#E7E4DC]">
                  <Lock className="h-2.5 w-2.5" />
                  Locked
                </span>
              )}
            </>
          ) : cat.optional ? (
            <div className="flex flex-col items-center justify-center px-4 text-center">
              <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-full border border-dashed border-[#CFC9BE] bg-white/70 text-[#A89F91]">
                <Plus className="h-4 w-4" />
              </div>
              <p className="text-xs font-medium text-[#71717A]">No {cat.singular}</p>
              <p className="mt-0.5 text-[11px] text-[#A89F91]">
                Click Include or pick from right
              </p>
            </div>
          ) : (
            <div className="px-4 text-center">
              <p className="text-xs font-medium text-[#71717A]">
                No {cat.label.toLowerCase()} available
              </p>
              <p className="mt-0.5 text-[11px] text-[#A89F91]">
                Upload or restore items in My Closet
              </p>
            </div>
          )}
        </button>

        <div className="flex items-center justify-between gap-2 border-t border-[#F2EFE9] bg-white px-2.5 py-2">
          <button
            type="button"
            onClick={() => handleCycleSlot(slotId, -1)}
            disabled={pool.length === 0}
            aria-label={`Previous ${cat.singular}`}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#52525B] transition-colors hover:bg-[#F4F2ED] hover:text-[#18181B] disabled:opacity-30"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <p
            title={piece ? piece.name : `No ${cat.singular}`}
            className="truncate text-center text-xs font-medium text-[#18181B]"
          >
            {piece ? piece.name : `No ${cat.singular}`}
          </p>

          <button
            type="button"
            onClick={() => handleCycleSlot(slotId, 1)}
            disabled={pool.length === 0}
            aria-label={`Next ${cat.singular}`}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#52525B] transition-colors hover:bg-[#F4F2ED] hover:text-[#18181B] disabled:opacity-30"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  };

  const activePickerCatObj = CATEGORIES.find((c) => c.id === pickerCategory);
  const pickerItems = filteredByCategory[pickerCategory] || [];
  const allPickerItems = allByCategory[pickerCategory] || [];
  const hasActiveFilter = styleFilter !== 'All' || sourceFilter !== 'all';

  return (
    <section className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
      {/* Top Studio Header & Controls */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#EBE8E1] pb-6 lg:flex-row lg:items-end">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A89F91]">
            Virtual Try-On &amp; Capsule Composer
          </p>
          <h2 className="font-editorial mt-1 text-3xl font-semibold text-[#18181B] sm:text-4xl">
            Outfit Studio
          </h2>
          <p className="mt-1 text-sm text-[#71717A]">
            Preview layered looks on-body, lock your favorite pieces, and randomize fresh combinations.
          </p>
        </div>

        {/* View Toggle + Filters */}
        <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center lg:justify-end">
          {/* On-Body vs Flat-Lay View Switcher */}
          <div className="inline-flex self-start rounded-full border border-[#E7E4DC] bg-white p-0.5 text-xs sm:self-auto">
            <button
              type="button"
              onClick={() => setViewMode('on-body')}
              className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-medium transition-all ${
                viewMode === 'on-body'
                  ? 'bg-[#18181B] text-white shadow-2xs'
                  : 'text-[#52525B] hover:text-[#18181B]'
              }`}
            >
              <User className="h-3.5 w-3.5" />
              <span>On-Body Preview</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('flat-lay')}
              className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-medium transition-all ${
                viewMode === 'flat-lay'
                  ? 'bg-[#18181B] text-white shadow-2xs'
                  : 'text-[#52525B] hover:text-[#18181B]'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>Flat-Lay Grid</span>
            </button>
          </div>

          {/* Style filter pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {STYLES.map((style) => (
              <button
                key={style}
                type="button"
                onClick={() => setStyleFilter(style)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                  styleFilter === style
                    ? 'bg-[#18181B] text-white'
                    : 'border border-[#E7E4DC] bg-white text-[#52525B] hover:border-[#A89F91] hover:text-[#18181B]'
                }`}
              >
                {style}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main 2-Column Studio Grid */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: On-Body / Flat-Lay Stage + Primary Actions */}
        <div className="lg:col-span-6">
          {/* Active Lookbook / Saved Remix Banner */}
          {activeOutfitMeta && (
            <div className="animate-fade-up mb-4 flex items-center justify-between gap-3 rounded-2xl border border-[#EBE8E1] bg-white px-4 py-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F4F2ED] text-[#18181B]">
                  <Sparkles className="h-3.5 w-3.5" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-[#18181B]">
                    {activeOutfitMeta.number
                      ? `Look #${String(activeOutfitMeta.number).padStart(2, '0')} · ${activeOutfitMeta.title}`
                      : activeOutfitMeta.title}
                  </p>
                  {activeOutfitMeta.tip && (
                    <p className="truncate text-[11px] text-[#71717A]">
                      {activeOutfitMeta.tip}
                    </p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={onClearMeta}
                title="Dismiss banner"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#71717A] hover:bg-[#F4F2ED] hover:text-[#18181B]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* Why This Works / Match Score Card */}
          <div className="mb-4 rounded-3xl border border-[#EBE8E1] bg-white px-5 py-4 shadow-xs">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-2xl bg-[#18181B] text-white">
                <span className="text-xs font-bold leading-none">
                  {matchEvaluation.score}%
                </span>
                <span className="mt-0.5 text-[8px] uppercase tracking-wider text-white/70">
                  Match
                </span>
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A89F91]">
                    Why This Works
                  </span>
                  <span className="rounded-full bg-[#FAF9F6] px-2 py-0.5 text-[10px] font-semibold text-[#18181B] ring-1 ring-[#E7E4DC]">
                    {matchEvaluation.label}
                  </span>
                </div>
                <ul className="mt-1.5 space-y-1">
                  {matchEvaluation.reasons.map((reason, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-1.5 text-[11px] leading-snug text-[#52525B]"
                    >
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#A89F91]" />
                      <span>{reason}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Stage Card */}
          <div className="rounded-3xl border border-[#EBE8E1] bg-white p-4 shadow-xs sm:p-6">
            {/* Anchor Piece ("Style Around 1 Piece") Banner */}
            {anchorPiece ? (
              <div className="animate-fade-up mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#18181B]/15 bg-[#FAF9F6] px-3.5 py-2.5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white p-1 ring-1 ring-[#EBE8E1]">
                    <img
                      src={anchorPiece.image}
                      alt={anchorPiece.name}
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#18181B] px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-white">
                        <Crosshair className="h-2.5 w-2.5" />
                        Anchor Piece
                      </span>
                      <span className="text-[10px] text-[#71717A]">
                        Styling outfit around this piece
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs font-semibold text-[#18181B]">
                      {anchorPiece.name}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleBuildAroundPiece(anchorPiece)}
                    className="flex items-center gap-1 rounded-full bg-[#18181B] px-3 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-[#27272A]"
                  >
                    <Wand2 className="h-3 w-3" />
                    <span>Another Match</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onAnchorChange(null)}
                    title="Clear Anchor Piece"
                    className="flex items-center gap-1 rounded-full border border-[#E2DED6] bg-white px-2.5 py-1.5 text-[11px] font-medium text-[#52525B] transition-colors hover:border-[#18181B] hover:text-[#18181B]"
                  >
                    <X className="h-3 w-3" />
                    <span className="hidden sm:inline">Clear</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl border border-dashed border-[#DDD8CE] bg-[#FAF9F6]/70 px-4 py-2.5">
                <div className="flex items-center gap-2 text-xs text-[#52525B]">
                  <Wand2 className="h-3.5 w-3.5 shrink-0 text-[#A89F91]" />
                  <span>
                    <span className="font-semibold text-[#18181B]">Style Around 1 Piece:</span>{' '}
                    Pick any piece on the right to automatically build a matching outfit around it.
                  </span>
                </div>
              </div>
            )}

            {viewMode === 'on-body' ? (
              renderOnBodyStage()
            ) : (
              <>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {renderFlatLaySlotCard('top', 'h-48 sm:h-56')}
                  {renderFlatLaySlotCard('outerwear', 'h-48 sm:h-56')}
                </div>
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                  {renderFlatLaySlotCard('bottom', 'h-48 sm:h-52')}
                  {renderFlatLaySlotCard('shoes', 'h-44 sm:h-52')}
                  {renderFlatLaySlotCard('accessory', 'h-44 sm:h-52')}
                </div>
              </>
            )}

            {/* Primary Action Bar */}
            <div className="mt-5 flex flex-col items-stretch justify-between gap-3 border-t border-[#EBE8E1] pt-5 sm:flex-row sm:items-center">
              <div className="flex flex-wrap items-center gap-2.5">
                {anchorPiece ? (
                  <>
                    <button
                      type="button"
                      onClick={() => handleBuildAroundPiece(anchorPiece)}
                      className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#18181B] px-5 py-3 text-xs font-semibold tracking-wide text-white shadow-xs transition-all hover:bg-[#27272A] active:scale-[0.98] sm:flex-initial"
                    >
                      <Wand2 className="h-4 w-4 shrink-0" />
                      <span className="max-w-[230px] truncate">
                        Generate Match Around {anchorPiece.name}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={handleRandomize}
                      className="flex items-center justify-center gap-1.5 rounded-full border border-[#E2DED6] bg-white px-4 py-3 text-xs font-semibold text-[#52525B] transition-all hover:border-[#18181B] hover:text-[#18181B]"
                    >
                      <Shuffle className="h-3.5 w-3.5" />
                      <span>Full Random</span>
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={handleRandomize}
                    className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#18181B] px-6 py-3 text-xs font-semibold tracking-wide text-white shadow-xs transition-all hover:bg-[#27272A] active:scale-[0.98] sm:flex-initial"
                  >
                    <Shuffle className="h-4 w-4" />
                    <span>Generate Random Outfit</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleOpenSaveForm}
                  className={`flex items-center justify-center gap-1.5 rounded-full border px-5 py-3 text-xs font-semibold transition-all ${
                    isSaving
                      ? 'border-[#18181B] bg-[#F4F2ED] text-[#18181B]'
                      : 'border-[#E2DED6] bg-white text-[#18181B] hover:border-[#18181B]'
                  }`}
                >
                  <Bookmark className="h-3.5 w-3.5" />
                  <span>{isSaving ? 'Close Save' : 'Save Outfit'}</span>
                </button>
              </div>

              {lockedCount > 0 && (
                <button
                  type="button"
                  onClick={unlockAll}
                  className="flex items-center justify-center gap-1.5 text-xs font-medium text-[#71717A] transition-colors hover:text-[#18181B]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Unlock {lockedCount} locked</span>
                </button>
              )}
            </div>

            {/* Inline Save Outfit Flow */}
            {isSaving && (
              <form
                onSubmit={handleSaveSubmit}
                className="animate-fade-up mt-4 rounded-2xl border border-[#EBE8E1] bg-[#FAF9F6] p-4 sm:p-5"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-editorial text-xl font-semibold text-[#18181B]">
                    Save to My Outfits
                  </h3>
                  <button
                    type="button"
                    onClick={() => setIsSaving(false)}
                    className="text-[#71717A] hover:text-[#18181B]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#52525B]">
                      Outfit Title
                    </label>
                    <input
                      type="text"
                      value={saveTitle}
                      onChange={(e) => setSaveTitle(e.target.value)}
                      placeholder="e.g., Sunday Espresso Run"
                      className="w-full rounded-xl border border-[#E2DED6] bg-white px-3.5 py-2 text-xs text-[#18181B] outline-none focus:border-[#18181B]"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#52525B]">
                      Style Tag
                    </label>
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {SAVE_STYLE_OPTIONS.map((style) => (
                        <button
                          key={style}
                          type="button"
                          onClick={() => setSaveStyle(style)}
                          className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-all ${
                            saveStyle === style
                              ? 'border-[#18181B] bg-[#18181B] text-white'
                              : 'border-[#E2DED6] bg-white text-[#52525B] hover:border-[#A89F91]'
                          }`}
                        >
                          {style}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-3">
                  <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#52525B]">
                    Styling Note (Optional)
                  </label>
                  <input
                    type="text"
                    value={saveNote}
                    onChange={(e) => setSaveNote(e.target.value)}
                    placeholder="e.g., Half-tuck the shirt and cuff the sleeves..."
                    className="w-full rounded-xl border border-[#E2DED6] bg-white px-3.5 py-2 text-xs text-[#18181B] outline-none focus:border-[#18181B]"
                  />
                </div>

                <div className="mt-4 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsSaving(false)}
                    className="rounded-full px-4 py-2 text-xs font-medium text-[#52525B] hover:bg-[#EAE6DE]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex items-center gap-1.5 rounded-full bg-[#18181B] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#27272A]"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>Save Outfit</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Right: Quick Piece Picker Panel */}
        <aside className="lg:col-span-6">
          <div className="sticky top-24 flex flex-col rounded-3xl border border-[#EBE8E1] bg-white p-5 shadow-xs sm:p-6">
            <div>
              <h3 className="font-editorial text-2xl font-semibold text-[#18181B]">
                Quick Piece Picker
              </h3>
              <p className="text-xs text-[#71717A]">
                {pickerClickMode === 'anchor'
                  ? 'Tap any piece to build a full matching outfit around it'
                  : 'Tap any piece to swap only that slot'}
              </p>
            </div>

            {/* Picker Click Mode: Build Around vs Swap Only */}
            <div className="mt-3 grid grid-cols-2 rounded-full border border-[#E7E4DC] bg-[#FAF9F6] p-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => setPickerClickMode('anchor')}
                className={`flex items-center justify-center gap-1.5 rounded-full py-1.5 font-semibold transition-all ${
                  pickerClickMode === 'anchor'
                    ? 'bg-[#18181B] text-white shadow-2xs'
                    : 'text-[#52525B] hover:text-[#18181B]'
                }`}
              >
                <Wand2 className="h-3 w-3" />
                <span>Build Around</span>
              </button>
              <button
                type="button"
                onClick={() => setPickerClickMode('swap')}
                className={`flex items-center justify-center gap-1.5 rounded-full py-1.5 font-semibold transition-all ${
                  pickerClickMode === 'swap'
                    ? 'bg-[#18181B] text-white shadow-2xs'
                    : 'text-[#52525B] hover:text-[#18181B]'
                }`}
              >
                <span>Swap Slot Only</span>
              </button>
            </div>

            {/* Category Tabs */}
            <div className="mt-4 flex flex-wrap gap-1.5 border-b border-[#EBE8E1] pb-3.5">
              {CATEGORIES.map((cat) => {
                const count = (filteredByCategory[cat.id] || []).length;
                const active = pickerCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setPickerCategory(cat.id)}
                    className={`rounded-full px-3 py-1 text-[11px] font-medium transition-all ${
                      active
                        ? 'bg-[#18181B] text-white'
                        : 'bg-[#F4F2ED] text-[#52525B] hover:bg-[#EAE6DE] hover:text-[#18181B]'
                    }`}
                  >
                    {cat.label} ({count})
                  </button>
                );
              })}
            </div>

            {/* Piece Grid */}
            <div className="mt-4 max-h-[560px] overflow-y-auto pr-1">
              {pickerItems.length === 0 && !activePickerCatObj?.optional ? (
                <div className="rounded-2xl border border-dashed border-[#DDD8CE] bg-[#FAF9F6] p-6 text-center">
                  <p className="text-xs font-medium text-[#52525B]">
                    No {activePickerCatObj?.label.toLowerCase()} match your current filter.
                  </p>
                  {hasActiveFilter && allPickerItems.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setStyleFilter('All');
                        setSourceFilter('all');
                      }}
                      className="mt-3 rounded-full bg-[#18181B] px-4 py-1.5 text-[11px] font-medium text-white hover:bg-[#27272A]"
                    >
                      Reset Filters
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3">
                  {/* Optional "None" card */}
                  {activePickerCatObj?.optional && (
                    <button
                      type="button"
                      onClick={() => handleSelectPiece(pickerCategory, null)}
                      className={`group flex flex-col items-center justify-center rounded-2xl border p-4 text-center transition-all ${
                        outfit[pickerCategory] === null
                          ? 'border-[#18181B] bg-[#FAF9F6] ring-1 ring-[#18181B]'
                          : 'border-dashed border-[#DDD8CE] bg-[#FAF9F6]/60 hover:border-[#A89F91]'
                      }`}
                    >
                      <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#71717A] ring-1 ring-[#EBE8E1]">
                        <EyeOff className="h-4 w-4" />
                      </div>
                      <span className="text-xs font-semibold text-[#18181B]">
                        None
                      </span>
                      <span className="mt-0.5 text-[10px] text-[#71717A]">
                        Skip {activePickerCatObj.singular.toLowerCase()}
                      </span>
                    </button>
                  )}

                  {pickerItems.map((item) => {
                    const isSelected = outfit[pickerCategory] === item.id;
                    const isAnchor = anchorPieceId === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectPiece(pickerCategory, item.id)}
                        className={`group relative flex flex-col overflow-hidden rounded-2xl border bg-white text-left transition-all ${
                          isAnchor
                            ? 'border-[#18181B] ring-2 ring-[#18181B]'
                            : isSelected
                            ? 'border-[#18181B] ring-1 ring-[#18181B]'
                            : 'border-[#EBE8E1] hover:border-[#A89F91]'
                        }`}
                      >
                        {isAnchor ? (
                          <span className="absolute top-2 right-2 z-10 flex items-center gap-0.5 rounded-full bg-[#18181B] px-1.5 py-0.5 text-[9px] font-semibold text-white">
                            <Crosshair className="h-2.5 w-2.5" />
                            Anchor
                          </span>
                        ) : isSelected ? (
                          <span className="absolute top-2 right-2 z-10 flex h-5 w-5 items-center justify-center rounded-full bg-[#18181B] text-white">
                            <Check className="h-3 w-3" />
                          </span>
                        ) : null}
                        {!item.isLookbook && (
                          <span className="absolute top-2 left-2 z-10 rounded-full bg-[#18181B]/85 px-1.5 py-0.5 text-[9px] font-semibold text-white">
                            Mine
                          </span>
                        )}
                        <div className="flex h-28 w-full items-center justify-center bg-[#F6F4EF] p-3">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="max-h-full max-w-full object-contain transition-transform duration-200 group-hover:scale-105"
                          />
                        </div>
                        <div className="p-2.5">
                          <p className="line-clamp-2 text-[11px] font-medium leading-tight text-[#18181B]">
                            {item.name}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
