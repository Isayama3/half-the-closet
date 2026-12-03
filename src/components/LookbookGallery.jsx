import { useState, useMemo } from 'react';
import { Sparkles, Trash2, BookOpen, Bookmark, ArrowRight } from 'lucide-react';
import { LOOKBOOK_OUTFITS, STYLES } from '../data/wardrobeData';

const STYLE_BADGE_CLASSES = {
  Casual: 'bg-[#F4F2ED] text-[#52525B]',
  Streetwear: 'bg-[#18181B] text-white',
  Evening: 'bg-[#EBE4DA] text-[#443E35]',
};

export default function LookbookGallery({
  allItems,
  savedOutfits,
  onLoadOutfit,
  onDeleteSavedOutfit,
  onGoToStudio,
}) {
  const [subTab, setSubTab] = useState('lookbook');
  const [styleFilter, setStyleFilter] = useState('All');

  const itemsById = useMemo(() => {
    const map = new Map();
    for (const item of allItems) {
      map.set(item.id, item);
    }
    return map;
  }, [allItems]);

  const filteredLookbook = useMemo(() => {
    if (styleFilter === 'All') return LOOKBOOK_OUTFITS;
    return LOOKBOOK_OUTFITS.filter((o) => o.style === styleFilter);
  }, [styleFilter]);

  const renderCollage = (pieces) => {
    const top = pieces.top ? itemsById.get(pieces.top) : null;
    const outerwear = pieces.outerwear ? itemsById.get(pieces.outerwear) : null;
    const bottom = pieces.bottom ? itemsById.get(pieces.bottom) : null;
    const shoes = pieces.shoes ? itemsById.get(pieces.shoes) : null;
    const accessory = pieces.accessory ? itemsById.get(pieces.accessory) : null;

    return (
      <div className="relative flex h-60 flex-col justify-between gap-2 bg-[#F6F4EF] p-4">
        {/* Upper row: Top (+ Outerwear if present) */}
        <div
          className={`grid h-1/2 items-center gap-2 ${
            outerwear ? 'grid-cols-2' : 'grid-cols-1'
          }`}
        >
          {top && (
            <div className="flex h-full items-center justify-center">
              <img
                src={top.image}
                alt={top.name}
                title={top.name}
                className="max-h-24 max-w-full object-contain drop-shadow-xs transition-transform duration-300 group-hover:scale-105"
              />
            </div>
          )}
          {outerwear && (
            <div className="flex h-full items-center justify-center">
              <img
                src={outerwear.image}
                alt={outerwear.name}
                title={outerwear.name}
                className="max-h-24 max-w-full object-contain drop-shadow-xs transition-transform duration-300 group-hover:scale-105"
              />
            </div>
          )}
        </div>

        {/* Lower row: Bottom + Shoes (+ Accessory if present) */}
        <div
          className={`grid h-1/2 items-center gap-2 ${
            accessory ? 'grid-cols-3' : 'grid-cols-2'
          }`}
        >
          {bottom && (
            <div className="flex h-full items-center justify-center">
              <img
                src={bottom.image}
                alt={bottom.name}
                title={bottom.name}
                className="max-h-24 max-w-full object-contain drop-shadow-xs transition-transform duration-300 group-hover:scale-105"
              />
            </div>
          )}
          {shoes && (
            <div className="flex h-full items-center justify-center">
              <img
                src={shoes.image}
                alt={shoes.name}
                title={shoes.name}
                className="max-h-20 max-w-full object-contain drop-shadow-xs transition-transform duration-300 group-hover:scale-105"
              />
            </div>
          )}
          {accessory && (
            <div className="flex h-full items-center justify-center">
              <img
                src={accessory.image}
                alt={accessory.name}
                title={accessory.name}
                className="max-h-16 max-w-full object-contain drop-shadow-xs transition-transform duration-300 group-hover:scale-105"
              />
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#EBE8E1] pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A89F91]">
            Curated Capsule Archive
          </p>
          <h2 className="font-editorial mt-1 text-3xl font-semibold text-[#18181B] sm:text-4xl">
            Lookbook &amp; Saved Outfits
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm text-[#71717A]">
            Explore all 25 curated looks built from 15 capsule pieces, or revisit the custom outfits
            you have saved in your browser. Load any look into the Studio to remix it.
          </p>
        </div>

        {/* Sub-tabs */}
        <div className="inline-flex self-start rounded-full border border-[#E7E4DC] bg-white p-1 md:self-auto">
          <button
            type="button"
            onClick={() => setSubTab('lookbook')}
            className={`flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition-all ${
              subTab === 'lookbook'
                ? 'bg-[#18181B] text-white shadow-xs'
                : 'text-[#52525B] hover:text-[#18181B]'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>The 25 Lookbook Outfits</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('saved')}
            className={`flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition-all ${
              subTab === 'saved'
                ? 'bg-[#18181B] text-white shadow-xs'
                : 'text-[#52525B] hover:text-[#18181B]'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" />
            <span>My Saved Outfits</span>
            <span
              className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                subTab === 'saved'
                  ? 'bg-white/20 text-white'
                  : 'bg-[#F4F2ED] text-[#52525B]'
              }`}
            >
              {savedOutfits.length}
            </span>
          </button>
        </div>
      </div>

      {/* Lookbook Tab */}
      {subTab === 'lookbook' && (
        <>
          {/* Style Filter Pills */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {STYLES.map((style) => {
                const count =
                  style === 'All'
                    ? LOOKBOOK_OUTFITS.length
                    : LOOKBOOK_OUTFITS.filter((o) => o.style === style).length;
                return (
                  <button
                    key={style}
                    type="button"
                    onClick={() => setStyleFilter(style)}
                    className={`rounded-full px-4 py-1.5 text-xs font-medium transition-all ${
                      styleFilter === style
                        ? 'bg-[#18181B] text-white'
                        : 'border border-[#E7E4DC] bg-white text-[#52525B] hover:border-[#A89F91] hover:text-[#18181B]'
                    }`}
                  >
                    {style} ({count})
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-[#71717A]">
              Showing {filteredLookbook.length} of {LOOKBOOK_OUTFITS.length} editorial looks
            </p>
          </div>

          {/* Lookbook Grid */}
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredLookbook.map((look) => (
              <article
                key={look.number}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#EBE8E1] bg-white transition-all hover:-translate-y-0.5 hover:shadow-md"
              >
                {renderCollage(look.pieces)}

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#A89F91]">
                        Look {String(look.number).padStart(2, '0')}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                          STYLE_BADGE_CLASSES[look.style] || 'bg-[#F4F2ED] text-[#52525B]'
                        }`}
                      >
                        {look.style}
                      </span>
                    </div>

                    <h3 className="font-editorial mt-1.5 text-xl font-semibold text-[#18181B]">
                      {look.title}
                    </h3>

                    <p className="mt-1.5 text-xs leading-relaxed text-[#71717A]">
                      {look.tip}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onLoadOutfit(look.pieces, {
                        number: look.number,
                        title: look.title,
                        style: look.style,
                        tip: look.tip,
                      })
                    }
                    className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#E7E4DC] bg-white py-2.5 text-xs font-semibold text-[#18181B] transition-colors hover:border-[#18181B] hover:bg-[#18181B] hover:text-white"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Load in Studio</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {/* Saved Outfits Tab */}
      {subTab === 'saved' && (
        <div className="mt-6">
          {savedOutfits.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#DDD8CE] bg-white px-6 py-16 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#F4F2ED] text-[#18181B]">
                <Bookmark className="h-6 w-6" />
              </div>
              <h3 className="font-editorial text-2xl font-semibold text-[#18181B]">
                No saved outfits yet
              </h3>
              <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[#71717A]">
                Assemble a combination in the Outfit Studio—mixing lookbook pieces with your own
                uploads—and click Save Outfit to build your personal style archive.
              </p>
              <button
                type="button"
                onClick={onGoToStudio}
                className="mt-5 flex items-center gap-2 rounded-full bg-[#18181B] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#27272A]"
              >
                <span>Open Outfit Studio</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {savedOutfits.map((saved) => (
                <article
                  key={saved.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[#EBE8E1] bg-white transition-all hover:-translate-y-0.5 hover:shadow-md"
                >
                  {renderCollage(saved.pieces)}

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A89F91]">
                          Saved Look
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                            STYLE_BADGE_CLASSES[saved.style] ||
                            'bg-[#F4F2ED] text-[#52525B]'
                          }`}
                        >
                          {saved.style}
                        </span>
                      </div>

                      <h3 className="font-editorial mt-1.5 text-xl font-semibold text-[#18181B]">
                        {saved.title}
                      </h3>

                      {saved.tip && (
                        <p className="mt-1.5 text-xs leading-relaxed text-[#71717A]">
                          {saved.tip}
                        </p>
                      )}
                    </div>

                    <div className="mt-4 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          onLoadOutfit(saved.pieces, {
                            title: saved.title,
                            style: saved.style,
                            tip: saved.tip,
                          })
                        }
                        className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#E7E4DC] bg-white py-2.5 text-xs font-semibold text-[#18181B] transition-colors hover:border-[#18181B] hover:bg-[#18181B] hover:text-white"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>Load in Studio</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteSavedOutfit(saved.id)}
                        title="Delete saved outfit"
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E7E4DC] text-[#71717A] transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
