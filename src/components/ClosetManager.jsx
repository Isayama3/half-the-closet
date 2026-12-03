import { useState } from 'react';
import { Plus, Trash2, EyeOff, RotateCcw, Sparkles } from 'lucide-react';
import { CATEGORIES } from '../data/wardrobeData';

export default function ClosetManager({
  items,
  hiddenLookbookCount,
  onOpenUpload,
  onDeleteCustomItem,
  onHideLookbookItem,
  onRestoreLookbook,
  onTryPieceInStudio,
}) {
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sourceFilter, setSourceFilter] = useState('all');

  const filtered = items.filter((item) => {
    if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
    if (sourceFilter === 'lookbook' && !item.isLookbook) return false;
    if (sourceFilter === 'custom' && item.isLookbook) return false;
    return true;
  });

  const customCount = items.filter((i) => !i.isLookbook).length;
  const lookbookCount = items.filter((i) => i.isLookbook).length;

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Top Intro */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#EBE8E1] pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A89F91]">
            Digital Capsule Wardrobe
          </p>
          <h2 className="font-editorial mt-1 text-3xl font-semibold text-[#18181B] sm:text-4xl">
            My Closet
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm text-[#71717A]">
            All 15 capsule wardrobe pieces from the{' '}
            <span className="font-medium text-[#18181B]">Half the Closet</span> lookbook. Tap any
            piece to build a matching outfit around it in the Studio.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {hiddenLookbookCount > 0 && (
            <button
              type="button"
              onClick={onRestoreLookbook}
              className="flex items-center gap-1.5 rounded-full border border-[#E2DED6] bg-white px-4 py-2 text-xs font-medium text-[#52525B] transition-colors hover:border-[#18181B] hover:text-[#18181B]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Restore {hiddenLookbookCount} Hidden</span>
            </button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="mt-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        {/* Category pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setCategoryFilter('all')}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
              categoryFilter === 'all'
                ? 'bg-[#18181B] text-white'
                : 'border border-[#E7E4DC] bg-white text-[#52525B] hover:border-[#A89F91]'
            }`}
          >
            All ({items.length})
          </button>
          {CATEGORIES.map((cat) => {
            const count = items.filter((i) => i.category === cat.id).length;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryFilter(cat.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                  categoryFilter === cat.id
                    ? 'bg-[#18181B] text-white'
                    : 'border border-[#E7E4DC] bg-white text-[#52525B] hover:border-[#A89F91]'
                }`}
              >
                {cat.label} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Grid */}
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">

        {filtered.map((item) => (
          <div
            key={item.id}
            className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#EBE8E1] bg-white transition-all hover:-translate-y-0.5 hover:shadow-md"
          >
            {/* Source badge */}
            <div className="absolute top-2.5 left-2.5 z-10">
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wide ${
                  item.isLookbook
                    ? 'bg-white/90 text-[#52525B] ring-1 ring-[#E7E4DC]'
                    : 'bg-[#18181B] text-white'
                }`}
              >
                {item.isLookbook ? 'Lookbook' : 'Uploaded'}
              </span>
            </div>

            {/* Delete / Hide */}
            <button
              type="button"
              onClick={() =>
                item.isLookbook
                  ? onHideLookbookItem(item.id)
                  : onDeleteCustomItem(item.id)
              }
              title={item.isLookbook ? 'Hide from active closet' : 'Delete uploaded piece'}
              className="absolute top-2.5 right-2.5 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-[#71717A] opacity-0 ring-1 ring-[#E7E4DC] transition-all group-hover:opacity-100 hover:bg-red-50 hover:text-red-600"
            >
              {item.isLookbook ? (
                <EyeOff className="h-3.5 w-3.5" />
              ) : (
                <Trash2 className="h-3.5 w-3.5" />
              )}
            </button>

            {/* Garment Pedestal */}
            <div className="flex h-48 items-center justify-center bg-[#F6F4EF] p-5">
              <img
                src={item.image}
                alt={item.name}
                className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
              />
            </div>

            {/* Meta */}
            <div className="flex flex-1 flex-col justify-between p-3.5">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#A89F91]">
                  {item.category}
                </p>
                <h3 className="mt-0.5 font-sans text-xs font-semibold leading-snug text-[#18181B]">
                  {item.name}
                </h3>
                <div className="mt-2 flex flex-wrap gap-1">
                  {item.styles.map((s) => (
                    <span
                      key={s}
                      className="rounded-md bg-[#F4F2ED] px-1.5 py-0.5 text-[10px] font-medium text-[#52525B]"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onTryPieceInStudio(item)}
                className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#E7E4DC] py-1.5 text-[11px] font-medium text-[#18181B] transition-colors hover:border-[#18181B] hover:bg-[#18181B] hover:text-white"
              >
                <Sparkles className="h-3 w-3" />
                <span>Build Outfit Around</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
