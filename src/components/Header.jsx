import { Sparkles, Shirt, BookOpen, Plus } from 'lucide-react';

export default function Header({
  activeTab,
  onTabChange,
  totalPieces,
  possibleOutfits,
  savedCount,
  onOpenUpload,
}) {
  const navItems = [
    { id: 'studio', label: 'Outfit Studio', icon: Sparkles },
    { id: 'closet', label: 'My Closet', icon: Shirt, badge: totalPieces },
    { id: 'lookbook', label: 'Lookbook & Saved', icon: BookOpen, badge: 25 + savedCount },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-[#EBE8E1] bg-[#FAF9F6]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onTabChange('studio')}
          className="group flex items-center gap-3 text-left"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#18181B] text-xs font-semibold tracking-wider text-white transition-transform group-hover:scale-105">
            HC
          </div>
          <div>
            <h1 className="font-editorial text-xl font-semibold leading-none tracking-tight text-[#18181B] sm:text-2xl">
              Half the Closet
            </h1>
            <p className="mt-0.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[#71717A]">
              Double the Outfits
            </p>
          </div>
        </button>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 rounded-full border border-[#E7E4DC] bg-white p-1 md:flex">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-[#18181B] text-white shadow-xs'
                    : 'text-[#52525B] hover:bg-[#F4F2ED] hover:text-[#18181B]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
                {item.badge !== undefined && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                      isActive ? 'bg-white/20 text-white' : 'bg-[#F4F2ED] text-[#52525B]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Stats */}
        <div className="flex items-center gap-2.5">
          <div
            title="Mathematical outfit combinations from your active closet"
            className="flex items-center gap-2 rounded-full border border-[#E7E4DC] bg-white px-3.5 py-1.5 text-xs"
          >
            <span className="font-semibold text-[#18181B]">{totalPieces} pieces</span>
            <span className="text-[#A89F91]">→</span>
            <span className="font-semibold text-[#18181B]">
              {possibleOutfits.toLocaleString()} outfits
            </span>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      <div className="flex items-center justify-around border-t border-[#EBE8E1] bg-white px-2 py-1.5 md:hidden">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange(item.id)}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                isActive ? 'bg-[#18181B] text-white' : 'text-[#52525B]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
}
