import { useMemo, useRef, useState, type FormEvent } from 'react';
import {
  Clock,
  Compass,
  MapPin,
  Menu,
  MessageSquareText,
  Navigation,
  Search,
  X,
} from 'lucide-react';
import {
  FLOOR_LABELS,
  SHOPS,
  STARTING_POINTS,
  type FloorId,
  type Shop,
  type StartingPoint,
} from './data/mallData';
import { computeRoute, searchShops } from './lib/routing';
import { BrandLogo } from './components/BrandLogo';
import { MallMap } from './components/MallMap';
import { RoutePanel } from './components/RoutePanel';
import { AiAssistantPanel } from './components/AiAssistantPanel';
import { DirectorySection } from './components/DirectorySection';

const HERO_IMAGE = '/src/assets/images/oman_mall_atrium_1797802685910.jpg';
const GALLERY_IMAGE = '/src/assets/images/oman_mall_gallery_1797802686801.jpg';

const QUICK_SEARCHES = ['Coffee', 'Perfume', 'Pharmacy', 'Shoes', 'Electronics', 'Toys'];

export default function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [startingPointId, setStartingPointId] = useState<string>('gate-1');
  const [selectedShopId, setSelectedShopId] = useState<string | null>('oud-royale');
  const [activeFloor, setActiveFloor] = useState<FloorId>('GF');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [pendingAiQuery, setPendingAiQuery] = useState<string | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [galleryImgFailed, setGalleryImgFailed] = useState(false);

  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const startingPoint: StartingPoint = useMemo(
    () => STARTING_POINTS.find((pt) => pt.id === startingPointId) ?? STARTING_POINTS[0],
    [startingPointId]
  );

  const selectedShop: Shop | null = useMemo(
    () => (selectedShopId ? SHOPS.find((s) => s.id === selectedShopId) ?? null : null),
    [selectedShopId]
  );

  const matchingShops = useMemo(() => {
    if (!searchQuery.trim()) {
      return SHOPS.filter((s) => s.popular);
    }
    return searchShops(searchQuery);
  }, [searchQuery]);

  const highlightedShopIds = useMemo(() => {
    if (!searchQuery.trim()) return new Set<string>();
    return new Set(matchingShops.map((s) => s.id));
  }, [searchQuery, matchingShops]);

  const computedRoute = useMemo(() => {
    if (!selectedShop) return null;
    return computeRoute(startingPoint, selectedShop);
  }, [startingPoint, selectedShop]);

  const hasNoResults = searchQuery.trim().length > 0 && matchingShops.length === 0;

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleFindShopAction = () => {
    scrollToSection('map-finder');
    window.setTimeout(() => {
      searchInputRef.current?.focus();
    }, 280);
  };

  const handleSelectShop = (shop: Shop, shouldScrollToMap = false) => {
    setSelectedShopId(shop.id);
    setActiveFloor(shop.floor);
    if (shouldScrollToMap) {
      scrollToSection('map-finder');
    }
  };

  const handleSelectStartingPoint = (point: StartingPoint) => {
    setStartingPointId(point.id);
    // Keep the visitor oriented on the starting floor when they change start directly
    setActiveFloor(point.floor);
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    searchInputRef.current?.focus();
  };

  const handleSearchSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      searchInputRef.current?.focus();
      return;
    }
    const results = searchShops(trimmed);
    if (results.length > 0) {
      handleSelectShop(results[0]);
    } else {
      // Clear any previously selected shop so "No Results Found" matches the map state clearly
      setSelectedShopId(null);
    }
  };

  const handleQuickSearch = (term: string) => {
    setSearchQuery(term);
    const results = searchShops(term);
    if (results.length > 0) {
      handleSelectShop(results[0]);
    }
  };

  const handleAskAiWithQuery = (query: string) => {
    setPendingAiQuery(query);
    scrollToSection('ai-assistant');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F7FA] text-[#0F2137]">
      {/* Sticky Top Bar (Strict 3-Zone Contract) */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-[#DCE4EE]">
        <div className="max-w-7xl mx-auto h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 rounded-md"
            aria-label="Find My Store home"
          >
            <BrandLogo />
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#42556B]" aria-label="Primary navigation">
            <a
              href="#map-finder"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('map-finder');
              }}
              className="hover:text-[#0B5CAD] hover:underline underline-offset-8 decoration-2 transition-colors whitespace-nowrap shrink-0"
            >
              Map Finder
            </a>
            <a
              href="#ai-assistant"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('ai-assistant');
              }}
              className="hover:text-[#0B5CAD] hover:underline underline-offset-8 decoration-2 transition-colors whitespace-nowrap shrink-0"
            >
              AI Assistant
            </a>
            <a
              href="#directory"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('directory');
              }}
              className="hover:text-[#0B5CAD] hover:underline underline-offset-8 decoration-2 transition-colors whitespace-nowrap shrink-0"
            >
              Directory
            </a>
            <a
              href="#visitor-info"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('visitor-info');
              }}
              className="hover:text-[#0B5CAD] hover:underline underline-offset-8 decoration-2 transition-colors whitespace-nowrap shrink-0"
            >
              Visitor Info
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleFindShopAction}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 rounded-lg bg-[#0B5CAD] text-white text-xs font-semibold hover:bg-[#084482] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Find a Shop
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden h-10 w-10 rounded-lg border border-[#D9E2EC] inline-flex items-center justify-center text-[#0F2137] hover:bg-[#EEF3F8] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#E6ECF2] bg-white px-4 py-3 flex flex-col gap-1">
            {[
              { id: 'map-finder', label: 'Map Finder' },
              { id: 'ai-assistant', label: 'AI Assistant' },
              { id: 'directory', label: 'Directory' },
              { id: 'visitor-info', label: 'Visitor Info' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className="text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#0F2137] hover:bg-[#EEF3F8] cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </header>

      <main id="top" className="flex-1">
        {/* Compact Architectural Welcome Hero */}
        <section className="relative bg-[#08223E] text-white overflow-hidden border-b border-[#0B5CAD]/30">
          {!heroImgFailed ? (
            <img
              src={HERO_IMAGE}
              alt="Bright modern Oman Mall atrium with blue glass skylight and white travertine walkways"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="absolute inset-0 w-full h-full object-cover object-center opacity-50"
            />
          ) : (
            <div
              className="absolute inset-0 bg-gradient-to-br from-[#083A6E] via-[#0B5CAD] to-[#1A6FC4]"
              aria-hidden="true"
            />
          )}
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#071F38]/95 via-[#092E54]/82 to-[#092E54]/45"
            aria-hidden="true"
          />

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 sm:py-12">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
              <div className="max-w-2xl">
                <p className="text-xs font-medium text-[#CBE2FB] flex flex-wrap items-center gap-2">
                  <span>Oman Mall Visitor Guide</span>
                  <span aria-hidden="true">·</span>
                  <span>2 Floors</span>
                  <span aria-hidden="true">·</span>
                  <span>39 Sample Shops</span>
                </p>
                <h1 className="mt-2 font-display text-[28px] sm:text-4xl lg:text-[42px] font-bold tracking-tight leading-[1.12] text-balance">
                  Find any shop inside Oman Mall with ease.
                </h1>
                <p className="mt-2.5 text-sm sm:text-[15px] text-[#DCE9F7] leading-relaxed max-w-xl">
                  Search by store name or item, choose your entrance, follow the highlighted route on our illustrative demo map, and see every shop along the way.
                </p>
              </div>
              <button
                type="button"
                onClick={handleFindShopAction}
                className="self-start sm:self-end inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-white text-[#0B5CAD] text-sm font-semibold hover:bg-[#EAF2FB] transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
              >
                <Search className="h-4 w-4" />
                <span>Search Shops</span>
              </button>
            </div>
          </div>
        </section>

        {/* Primary Interactive Workspace: Search -> Map -> Route on Mobile; Split Sidebar + Sticky Map on Desktop */}
        <section
          id="map-finder"
          className="scroll-mt-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 lg:py-10"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
            {/* 1. Search & Starting Point Card (Left top on desktop, First on mobile) */}
            <div className="lg:col-span-4 lg:col-start-1 lg:row-start-1 bg-white border border-[#D8E2EC] rounded-2xl p-4 sm:p-5 space-y-4 shadow-[0_1px_3px_rgba(15,33,55,0.04)]">
                <form onSubmit={handleSearchSubmit}>
                  <label
                    htmlFor="shop-search-input"
                    className="block text-xs font-semibold text-[#0F2137] mb-1.5"
                  >
                    Search for a shop
                  </label>
                  <div className="flex gap-2">
                    <div className="relative flex-1 min-w-0">
                      <Search className="h-4 w-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        ref={searchInputRef}
                        id="shop-search-input"
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Escape' && searchQuery) {
                            e.preventDefault();
                            handleClearSearch();
                          }
                        }}
                        placeholder="Shop name, e.g., Oud Royale..."
                        autoComplete="off"
                        className="w-full h-11 pl-10 pr-9 rounded-lg border border-[#CBD5E1] bg-[#FAFBFD] text-sm text-[#0F2137] placeholder:text-[#7A8A9E] focus:bg-white focus:border-[#0B5CAD] focus:outline-none focus:ring-2 focus:ring-[#0B5CAD]/15 [&::-webkit-search-cancel-button]:hidden"
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={handleClearSearch}
                          aria-label="Clear search"
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 h-6 w-6 rounded inline-flex items-center justify-center text-[#64748B] hover:text-[#0F2137] hover:bg-[#EBF0F5] cursor-pointer"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                    <button
                      type="submit"
                      className="h-11 px-4 rounded-lg bg-[#0B5CAD] text-white text-xs font-semibold hover:bg-[#084482] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Search
                    </button>
                  </div>

                  {/* Quick filter suggestions */}
                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                    {QUICK_SEARCHES.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => handleQuickSearch(term)}
                        className="px-2.5 py-1 rounded-md bg-[#F0F4F8] text-[11px] font-medium text-[#42556B] hover:bg-[#E1ECF8] hover:text-[#0B5CAD] transition-colors cursor-pointer"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </form>

                {/* Starting Point Selector */}
                <div className="pt-3.5 border-t border-[#EDF1F5]">
                  <label
                    htmlFor="starting-point-select"
                    className="block text-xs font-semibold text-[#0F2137] mb-1.5"
                  >
                    Starting point
                  </label>
                  <div className="relative">
                    <Navigation className="h-4 w-4 text-[#0B5CAD] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <select
                      id="starting-point-select"
                      value={startingPointId}
                      onChange={(e) => {
                        const found = STARTING_POINTS.find((pt) => pt.id === e.target.value);
                        if (found) handleSelectStartingPoint(found);
                      }}
                      className="w-full h-11 pl-10 pr-8 rounded-lg border border-[#CBD5E1] bg-[#FAFBFD] text-sm font-medium text-[#0F2137] focus:bg-white focus:border-[#0B5CAD] focus:outline-none focus:ring-2 focus:ring-[#0B5CAD]/15 cursor-pointer"
                    >
                      {STARTING_POINTS.map((pt) => (
                        <option key={pt.id} value={pt.id}>
                          {pt.name} ({pt.floor})
                        </option>
                      ))}
                    </select>
                  </div>
                  <p className="mt-1.5 text-[11px] text-[#526378]">
                    {startingPoint.description} · You can also click any entrance on the map.
                  </p>
                </div>

                {/* Matching Results OR Clear "No Results Found" Message */}
                <div className="pt-3.5 border-t border-[#EDF1F5]">
                  <div className="flex items-center justify-between mb-2">
                    <h2 className="text-xs font-semibold text-[#0F2137]">
                      {searchQuery.trim()
                        ? `Matching shops (${matchingShops.length})`
                        : 'Popular sample shops'}
                    </h2>
                    {searchQuery.trim() && (
                      <button
                        type="button"
                        onClick={handleClearSearch}
                        className="text-[11px] font-semibold text-[#0B5CAD] hover:underline underline-offset-2 cursor-pointer"
                      >
                        Search again
                      </button>
                    )}
                  </div>

                  {hasNoResults ? (
                    <div
                      role="status"
                      aria-live="polite"
                      className="rounded-lg border border-[#E5D4BE] bg-[#FDF8F1] p-4 text-center space-y-2.5"
                    >
                      <p className="font-display text-sm font-bold text-[#7C3E05]">
                        No Results Found
                      </p>
                      <p className="text-xs text-[#6B5036] leading-relaxed">
                        We couldn&apos;t find a shop matching &ldquo;{searchQuery.trim()}&rdquo; in our sample Oman Mall directory.
                      </p>
                      <div className="pt-1 flex flex-col sm:flex-row gap-2 justify-center">
                        <button
                          type="button"
                          onClick={handleClearSearch}
                          className="px-3.5 py-2 rounded-lg border border-[#D9C3A8] bg-white text-xs font-semibold text-[#0F2137] hover:bg-[#F4F7FA] transition-colors cursor-pointer"
                        >
                          Search Again
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAskAiWithQuery(searchQuery.trim())}
                          className="px-3.5 py-2 rounded-lg bg-[#0B5CAD] text-white text-xs font-semibold hover:bg-[#084482] transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <MessageSquareText className="h-3.5 w-3.5" />
                          <span>Ask AI Assistant</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="mall-scroll max-h-[210px] overflow-y-auto divide-y divide-[#EDF1F5] -mx-1 px-1">
                      {matchingShops.map((shop) => {
                        const isSelected = selectedShopId === shop.id;
                        return (
                          <button
                            key={shop.id}
                            type="button"
                            onClick={() => handleSelectShop(shop)}
                            className={`w-full text-left py-2.5 px-2.5 rounded-lg transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                              isSelected
                                ? 'bg-[#FDF6EE] text-[#7C3E05]'
                                : 'hover:bg-[#F1F6FC] text-[#0F2137]'
                            }`}
                          >
                            <div className="min-w-0">
                              <p className="text-sm font-semibold truncate">{shop.name}</p>
                              <p className="text-[11px] text-[#526378] truncate">
                                {FLOOR_LABELS[shop.floor]} · {shop.wing} · {shop.category}
                              </p>
                            </div>
                            <span
                              className={`font-mono text-[11px] font-semibold shrink-0 ${
                                isSelected ? 'text-[#A65307]' : 'text-[#0B5CAD]'
                              }`}
                            >
                              {shop.unitCode}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
            </div>

            {/* 2. Interactive Mall Map (Right spanning 2 rows on desktop, Second on mobile right below search!) */}
            <div className="lg:col-span-8 lg:col-start-5 lg:row-start-1 lg:row-span-2 lg:sticky lg:top-20">
              <MallMap
                activeFloor={activeFloor}
                onFloorChange={setActiveFloor}
                selectedShop={selectedShop}
                onSelectShop={(shop) => handleSelectShop(shop)}
                startingPoint={startingPoint}
                onSelectStartingPoint={handleSelectStartingPoint}
                route={computedRoute}
                highlightedShopIds={highlightedShopIds}
              />

              {/* Quiet helper strip beneath map */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[#526378]">
                <span>
                  Sample demonstration data · {SHOPS.length} shops across Ground Floor (GF) and First Floor (L1).
                </span>
                <button
                  type="button"
                  onClick={() => handleAskAiWithQuery(searchQuery.trim() || 'Where can I buy coffee or a gift?')}
                  className="text-[#0B5CAD] font-semibold inline-flex items-center gap-1.5 hover:underline underline-offset-2 cursor-pointer"
                >
                  <MessageSquareText className="h-3.5 w-3.5" />
                  <span>Need help choosing? Ask AI Assistant</span>
                </button>
              </div>
            </div>

            {/* 3. Active Route & Shops Along Route Panel (Left bottom on desktop, Third on mobile) */}
            <div className="lg:col-span-4 lg:col-start-1 lg:row-start-2">
              <RoutePanel
                route={computedRoute}
                selectedShop={selectedShop}
                activeFloor={activeFloor}
                onSelectShop={(shop) => handleSelectShop(shop)}
                onFloorChange={setActiveFloor}
                onClearRoute={() => setSelectedShopId(null)}
                onChangeSearch={handleFindShopAction}
              />
            </div>
          </div>
        </section>

        {/* AI Search Assistant Section */}
        <AiAssistantPanel
          startingPoint={startingPoint}
          externalQuery={pendingAiQuery}
          onExternalQueryConsumed={() => setPendingAiQuery(null)}
          onSelectShop={(shop) => handleSelectShop(shop, true)}
        />

        {/* Complete Filterable Sample Shop Directory */}
        <DirectorySection
          selectedShopId={selectedShopId}
          onSelectShop={(shop) => handleSelectShop(shop, true)}
        />

        {/* Visitor Information Section */}
        <section
          id="visitor-info"
          className="scroll-mt-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-[#D8E2EC] bg-[#E8F1FB] min-h-[240px] shadow-[0_1px_3px_rgba(15,33,55,0.04)]">
              {!galleryImgFailed ? (
                <img
                  src={GALLERY_IMAGE}
                  alt="Modern light grey and cobalt blue architectural corridor inside Oman Mall"
                  referrerPolicy="no-referrer"
                  onError={() => setGalleryImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-[#0B5CAD]">
                  <Compass className="h-10 w-10 mb-2" />
                  <p className="font-display font-semibold">Oman Mall Gallery</p>
                </div>
              )}
            </div>

            <div className="lg:col-span-7 flex flex-col justify-center">
              <p className="text-xs font-semibold text-[#0B5CAD]">Visitor Information</p>
              <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-[#0F2137] tracking-tight">
                Plan your visit smoothly
              </h2>
              <p className="mt-3 text-sm text-[#526378] leading-relaxed max-w-2xl">
                Find My Store is an interactive wayfinding demonstration built for Oman Mall visitors. All shop names, unit numbers, operating hours, and corridor routes represent sample demonstration data on an illustrative floor map — not live indoor GPS or real-time positioning.
              </p>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-5 pt-6 border-t border-[#DDE5EE]">
                <div>
                  <p className="text-xs font-semibold text-[#0F2137] flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-[#0B5CAD]" />
                    <span>Typical Hours (Demo)</span>
                  </p>
                  <p className="mt-1.5 text-xs text-[#526378] leading-relaxed">
                    Retail: 10:00 AM – 10:00 PM
                    <br />
                    Dining: 8:00 AM – 11:30 PM
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold text-[#0F2137] flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-[#0B5CAD]" />
                    <span>Gates &amp; Access</span>
                  </p>
                  <p className="mt-1.5 text-xs text-[#526378] leading-relaxed">
                    Gates 1–3 on Ground Floor
                    <br />
                    North Parking &amp; L1 Bridge
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold text-[#0F2137] flex items-center gap-1.5">
                    <Compass className="h-4 w-4 text-[#0B5CAD]" />
                    <span>Floor Transfers</span>
                  </p>
                  <p className="mt-1.5 text-xs text-[#526378] leading-relaxed">
                    Central Atrium Escalators
                    <br />
                    East &amp; West Elevators
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Clean Footer */}
      <footer className="bg-white border-t border-[#DCE4EE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <BrandLogo />
            <p className="mt-1.5 text-xs text-[#526378]">
              Oman Mall wayfinding demonstration · Illustrative map &amp; sample shop directory only.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-[#526378]">
            <button
              type="button"
              onClick={() => scrollToSection('map-finder')}
              className="hover:text-[#0B5CAD] cursor-pointer"
            >
              Map Finder
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('ai-assistant')}
              className="hover:text-[#0B5CAD] cursor-pointer"
            >
              AI Assistant
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('directory')}
              className="hover:text-[#0B5CAD] cursor-pointer"
            >
              Directory
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('visitor-info')}
              className="hover:text-[#0B5CAD] cursor-pointer"
            >
              Visitor Info
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
