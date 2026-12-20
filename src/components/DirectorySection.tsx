import { useMemo, useState } from 'react';
import { ArrowUpRight, Search, X } from 'lucide-react';
import {
  FLOOR_LABELS,
  SHOP_CATEGORIES,
  type FloorId,
  type Shop,
  type ShopCategory,
} from '../data/mallData';
import { searchShops } from '../lib/routing';

interface DirectorySectionProps {
  selectedShopId: string | null;
  onSelectShop: (shop: Shop) => void;
}

export function DirectorySection({ selectedShopId, onSelectShop }: DirectorySectionProps) {
  const [category, setCategory] = useState<'All' | ShopCategory>('All');
  const [floorFilter, setFloorFilter] = useState<'ALL' | FloorId>('ALL');
  const [localQuery, setLocalQuery] = useState('');

  const filteredShops = useMemo(() => {
    const base = searchShops(localQuery, category);
    if (floorFilter === 'ALL') return base;
    return base.filter((shop) => shop.floor === floorFilter);
  }, [localQuery, category, floorFilter]);

  const hasFilters = category !== 'All' || floorFilter !== 'ALL' || localQuery.trim() !== '';

  const resetFilters = () => {
    setCategory('All');
    setFloorFilter('ALL');
    setLocalQuery('');
  };

  return (
    <section
      id="directory"
      className="scroll-mt-20 bg-white border-b border-[#DCE4EE]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#0B5CAD]">Sample Demo Directory</p>
          <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-[#0F2137] tracking-tight">
            Browse all Oman Mall shops
          </h2>
          <p className="mt-2 text-sm text-[#526378] max-w-xl">
            Filter the sample demonstration listings by category, floor, or keyword. Select any shop to highlight its location and route on the map above.
          </p>
        </div>

        {/* Inline Directory Search */}
        <div className="relative w-full md:w-72 shrink-0">
          <Search className="h-4 w-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={localQuery}
            onChange={(e) => setLocalQuery(e.target.value)}
            placeholder="Filter directory..."
            aria-label="Filter shop directory"
            className="w-full h-10 pl-9 pr-8 rounded-lg border border-[#D9E2EC] bg-white text-sm text-[#0F2137] placeholder:text-[#7A8A9E] focus:border-[#0B5CAD] focus:outline-none focus:ring-2 focus:ring-[#0B5CAD]/15"
          />
          {localQuery && (
            <button
              type="button"
              onClick={() => setLocalQuery('')}
              aria-label="Clear directory filter"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#0F2137] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Category & Floor Filter Controls */}
      <div className="mt-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#E6ECF2]">
        <div
          className="no-scrollbar flex overflow-x-auto lg:flex-wrap items-center gap-1.5 -mx-4 px-4 sm:mx-0 sm:px-0 pb-1 lg:pb-0"
          role="group"
          aria-label="Filter by category"
        >
          {(['All', ...SHOP_CATEGORIES] as const).map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#0B5CAD] text-white'
                    : 'bg-[#F4F7FA] border border-[#DDE5EE] text-[#42556B] hover:border-[#0B5CAD] hover:text-[#0B5CAD]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#EBF0F5] rounded-lg self-start lg:self-auto shrink-0">
          {(
            [
              { id: 'ALL', label: 'All Floors' },
              { id: 'GF', label: 'Ground (GF)' },
              { id: 'L1', label: 'First (L1)' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFloorFilter(item.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                floorFilter === item.id ? 'bg-white text-[#0B5CAD] shadow-xs' : 'text-[#526378] hover:text-[#0F2137]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Result count line */}
      <div className="mt-4 mb-5 flex items-center justify-between text-xs text-[#526378]">
        <span className="tabular-nums">
          Showing <strong className="text-[#0F2137]">{filteredShops.length}</strong> sample{' '}
          {filteredShops.length === 1 ? 'shop' : 'shops'}
        </span>
        {hasFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="text-[#0B5CAD] font-semibold hover:underline underline-offset-2 cursor-pointer"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Shop Directory Grid */}
      {filteredShops.length === 0 ? (
        <div className="bg-white border border-[#D9E2EC] rounded-xl p-10 text-center">
          <h3 className="font-display text-lg font-bold text-[#0F2137]">No Results Found</h3>
          <p className="mt-1.5 text-sm text-[#526378] max-w-md mx-auto">
            No sample shops match your current search or filter. Clear your filters to search again.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 px-4 py-2 rounded-lg bg-[#0B5CAD] text-white text-xs font-semibold hover:bg-[#084482] transition-colors cursor-pointer"
          >
            Search Again
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredShops.map((shop) => {
            const isSelected = selectedShopId === shop.id;
            return (
              <button
                key={shop.id}
                type="button"
                onClick={() => onSelectShop(shop)}
                className={`text-left p-4 rounded-xl border transition-all duration-150 flex flex-col justify-between gap-3 cursor-pointer group ${
                  isSelected
                    ? 'bg-[#FDF6EE] border-[#C2640A] shadow-[0_2px_8px_rgba(194,100,10,0.08)]'
                    : 'bg-[#FAFBFD] border-[#DDE5EE] hover:border-[#0B5CAD] hover:bg-white hover:-translate-y-0.5 hover:shadow-[0_4px_12px_rgba(15,33,55,0.06)]'
                }`}
              >
                <div>
                  <p className="text-xs text-[#526378] flex flex-wrap items-center gap-1.5">
                    <span className="font-mono font-semibold text-[#0B5CAD]">{shop.unitCode}</span>
                    <span aria-hidden="true">·</span>
                    <span>{FLOOR_LABELS[shop.floor]}</span>
                    <span aria-hidden="true">·</span>
                    <span>{shop.category}</span>
                  </p>
                  <h3 className="mt-1.5 font-display text-base font-semibold text-[#0F2137]">{shop.name}</h3>
                  <p className="mt-1 text-xs text-[#526378] leading-relaxed line-clamp-2">{shop.description}</p>
                </div>

                <div className="flex items-center justify-between pt-2.5 border-t border-[#EDF1F5] text-xs">
                  <span className="text-[#526378] truncate">{shop.wing}</span>
                  <span
                    className={`font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 ${
                      isSelected ? 'text-[#A65307]' : 'text-[#0B5CAD]'
                    }`}
                  >
                    <span>{isSelected ? 'Selected' : 'Route'}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
      </div>
    </section>
  );
}
