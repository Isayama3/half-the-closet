import { useState, useEffect, useMemo, useRef } from 'react';
import { CheckCircle2 } from 'lucide-react';
import Header from './components/Header';
import OutfitStudio from './components/OutfitStudio';
import ClosetManager from './components/ClosetManager';
import LookbookGallery from './components/LookbookGallery';
import UploadModal from './components/UploadModal';
import { DEFAULT_WARDROBE, LOOKBOOK_OUTFITS, CATEGORIES } from './data/wardrobeData';
import {
  loadCustomItems,
  saveCustomItem,
  deleteCustomItem,
  loadSavedOutfits,
  persistSavedOutfits,
  loadHiddenLookbookIds,
  persistHiddenLookbookIds,
  calculatePossibleOutfits,
} from './utils/storage';
import { generateOutfitAroundPiece } from './utils/stylingEngine';

const INITIAL_LOOK = LOOKBOOK_OUTFITS[10]; // Look #11: Off-Duty Leather (all 5 slots populated)

export default function App() {
  const [activeTab, setActiveTab] = useState('studio');
  const [customItems, setCustomItems] = useState([]);
  const [savedOutfits, setSavedOutfits] = useState(() => loadSavedOutfits());
  const [hiddenLookbookIds, setHiddenLookbookIds] = useState(() => loadHiddenLookbookIds());
  const [isUploadOpen, setIsUploadOpen] = useState(false);

  const [outfit, setOutfit] = useState(() => ({ ...INITIAL_LOOK.pieces }));
  const [anchorPieceId, setAnchorPieceId] = useState(null);
  const [activeOutfitMeta, setActiveOutfitMeta] = useState(() => ({
    number: INITIAL_LOOK.number,
    title: INITIAL_LOOK.title,
    style: INITIAL_LOOK.style,
    tip: INITIAL_LOOK.tip,
  }));

  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = (message) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), message });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 2800);
  };

  useEffect(() => {
    let mounted = true;
    loadCustomItems().then((items) => {
      if (mounted && Array.isArray(items)) {
        const sorted = [...items].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        setCustomItems(sorted);
      }
    });
    return () => {
      mounted = false;
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const allItems = useMemo(
    () => [...DEFAULT_WARDROBE, ...customItems],
    [customItems]
  );

  const activeItems = useMemo(() => {
    const hiddenSet = new Set(hiddenLookbookIds);
    return [
      ...DEFAULT_WARDROBE.filter((item) => !hiddenSet.has(item.id)),
      ...customItems,
    ];
  }, [hiddenLookbookIds, customItems]);

  const possibleOutfits = useMemo(
    () => calculatePossibleOutfits(activeItems),
    [activeItems]
  );

  const sanitizeOutfitAfterRemoval = (removedId, remainingItems) => {
    if (anchorPieceId === removedId) {
      setAnchorPieceId(null);
    }
    setOutfit((prev) => {
      let changed = false;
      const next = { ...prev };
      for (const cat of CATEGORIES) {
        if (next[cat.id] === removedId) {
          changed = true;
          if (cat.optional) {
            next[cat.id] = null;
          } else {
            const replacement = remainingItems.find((i) => i.category === cat.id);
            next[cat.id] = replacement ? replacement.id : null;
          }
        }
      }
      return changed ? next : prev;
    });
  };

  const handleAddItem = async (newItem) => {
    await saveCustomItem(newItem);
    const nextCustom = [newItem, ...customItems];
    setCustomItems(nextCustom);

    const hiddenSet = new Set(hiddenLookbookIds);
    const nextActive = [
      ...DEFAULT_WARDROBE.filter((item) => !hiddenSet.has(item.id)),
      ...nextCustom,
    ];

    if (activeTab === 'studio') {
      const result = generateOutfitAroundPiece(newItem, nextActive, {
        currentOutfit: outfit,
      });
      setAnchorPieceId(newItem.id);
      setOutfit(result.pieces);
      setActiveOutfitMeta(null);
      showToast(`Added "${newItem.name}" & styled a matching outfit`);
    } else {
      showToast(`Added "${newItem.name}" to your closet`);
    }
  };

  const handleDeleteCustomItem = async (id) => {
    const target = customItems.find((i) => i.id === id);
    await deleteCustomItem(id);
    const nextCustom = customItems.filter((i) => i.id !== id);
    setCustomItems(nextCustom);

    const hiddenSet = new Set(hiddenLookbookIds);
    const remaining = [
      ...DEFAULT_WARDROBE.filter((item) => !hiddenSet.has(item.id)),
      ...nextCustom,
    ];
    sanitizeOutfitAfterRemoval(id, remaining);
    showToast(target ? `Removed "${target.name}"` : 'Removed uploaded piece');
  };

  const handleHideLookbookItem = (id) => {
    if (hiddenLookbookIds.includes(id)) return;
    const target = DEFAULT_WARDROBE.find((i) => i.id === id);
    const nextHidden = [...hiddenLookbookIds, id];
    setHiddenLookbookIds(nextHidden);
    persistHiddenLookbookIds(nextHidden);

    const hiddenSet = new Set(nextHidden);
    const remaining = [
      ...DEFAULT_WARDROBE.filter((item) => !hiddenSet.has(item.id)),
      ...customItems,
    ];
    sanitizeOutfitAfterRemoval(id, remaining);
    showToast(target ? `Hidden "${target.name}" from active closet` : 'Piece hidden');
  };

  const handleRestoreLookbook = () => {
    setHiddenLookbookIds([]);
    persistHiddenLookbookIds([]);
    showToast('Restored all 15 lookbook pieces');
  };

  const handleTryPieceInStudio = (item) => {
    const result = generateOutfitAroundPiece(item, activeItems, {
      currentOutfit: outfit,
    });
    setAnchorPieceId(item.id);
    setOutfit(result.pieces);
    setActiveOutfitMeta(null);
    setActiveTab('studio');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(`Built a ${result.evaluation.score}% match around "${item.name}"`);
  };

  const handleLoadOutfit = (pieces, meta) => {
    // If any piece in the loaded outfit is currently hidden, unhide it so Studio renders it
    const pieceIds = Object.values(pieces).filter(Boolean);
    const hiddenToRestore = hiddenLookbookIds.filter((id) => pieceIds.includes(id));
    if (hiddenToRestore.length > 0) {
      const nextHidden = hiddenLookbookIds.filter((id) => !pieceIds.includes(id));
      setHiddenLookbookIds(nextHidden);
      persistHiddenLookbookIds(nextHidden);
    }

    setAnchorPieceId(null);
    setOutfit({ ...pieces });
    setActiveOutfitMeta(meta || null);
    setActiveTab('studio');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(meta?.title ? `Loaded "${meta.title}" in Studio` : 'Outfit loaded in Studio');
  };

  const handleSaveOutfit = (newOutfit) => {
    const next = [newOutfit, ...savedOutfits];
    setSavedOutfits(next);
    persistSavedOutfits(next);
    showToast(`Saved "${newOutfit.title}" to My Saved Outfits`);
  };

  const handleDeleteSavedOutfit = (id) => {
    const target = savedOutfits.find((o) => o.id === id);
    const next = savedOutfits.filter((o) => o.id !== id);
    setSavedOutfits(next);
    persistSavedOutfits(next);
    showToast(target ? `Deleted "${target.title}"` : 'Deleted saved outfit');
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF9F6] text-[#18181B]">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        totalPieces={activeItems.length}
        possibleOutfits={possibleOutfits}
        savedCount={savedOutfits.length}
        onOpenUpload={() => setIsUploadOpen(true)}
      />

      <main className="flex-1">
        {activeTab === 'studio' && (
          <OutfitStudio
            items={activeItems}
            outfit={outfit}
            onChangeOutfit={setOutfit}
            anchorPieceId={anchorPieceId}
            onAnchorChange={setAnchorPieceId}
            activeOutfitMeta={activeOutfitMeta}
            onClearMeta={() => setActiveOutfitMeta(null)}
            onSaveOutfit={handleSaveOutfit}
            onOpenUpload={() => setIsUploadOpen(true)}
          />
        )}

        {activeTab === 'closet' && (
          <ClosetManager
            items={activeItems}
            hiddenLookbookCount={hiddenLookbookIds.length}
            onOpenUpload={() => setIsUploadOpen(true)}
            onDeleteCustomItem={handleDeleteCustomItem}
            onHideLookbookItem={handleHideLookbookItem}
            onRestoreLookbook={handleRestoreLookbook}
            onTryPieceInStudio={handleTryPieceInStudio}
          />
        )}

        {activeTab === 'lookbook' && (
          <LookbookGallery
            allItems={allItems}
            savedOutfits={savedOutfits}
            onLoadOutfit={handleLoadOutfit}
            onDeleteSavedOutfit={handleDeleteSavedOutfit}
            onGoToStudio={() => setActiveTab('studio')}
          />
        )}
      </main>

      {/* Subtle Editorial Footer */}
      <footer className="mt-12 border-t border-[#EBE8E1] bg-[#FAF9F6]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-6 text-center sm:flex-row sm:px-6 sm:text-left lg:px-8">
          <p className="font-editorial text-sm font-semibold text-[#18181B]">
            Half the Closet, Double the Outfits
          </p>
          <p className="text-xs text-[#71717A]">
            Half the Closet, Double the Outfits — Personal Project by Dalal Abdulaziz Alsaud
          </p>
        </div>
      </footer>

      {/* Toast Notification */}
      {toast && (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          className="animate-fade-up fixed right-5 bottom-5 z-50 flex items-center gap-2.5 rounded-full border border-[#27272A] bg-[#18181B] px-4 py-2.5 text-xs font-medium text-white shadow-lg"
        >
          <CheckCircle2 className="h-4 w-4 text-[#A89F91]" />
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
