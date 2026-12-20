import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Clock,
  Footprints,
  MapPin,
  Route,
  Store,
  X,
} from 'lucide-react';
import { FLOOR_LABELS, type FloorId, type Shop } from '../data/mallData';
import type { ComputedRoute } from '../lib/routing';

interface RoutePanelProps {
  route: ComputedRoute | null;
  selectedShop: Shop | null;
  activeFloor: FloorId;
  onSelectShop: (shop: Shop) => void;
  onFloorChange: (floor: FloorId) => void;
  onClearRoute: () => void;
  onChangeSearch?: () => void;
}

export function RoutePanel({
  route,
  selectedShop,
  activeFloor,
  onSelectShop,
  onFloorChange,
  onClearRoute,
  onChangeSearch,
}: RoutePanelProps) {
  const [tab, setTab] = useState<'along' | 'steps'>('along');

  if (!selectedShop || !route) {
    return (
      <div className="bg-white border border-[#D8E2EC] rounded-2xl p-5 text-sm text-[#526378] shadow-[0_1px_3px_rgba(15,33,55,0.04)]">
        <div className="flex items-start gap-3">
          <div className="h-9 w-9 rounded-lg bg-[#EEF3F8] text-[#0B5CAD] flex items-center justify-center shrink-0">
            <Route className="h-4.5 w-4.5" />
          </div>
          <div>
            <p className="font-semibold text-[#0F2137]">No shop selected yet</p>
            <p className="mt-1 leading-relaxed text-[13px]">
              Search for a shop above or click any unit directly on the illustrative Oman Mall map to view its location, highlighted route, and nearby shops along your walk.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-[#D8E2EC] rounded-2xl overflow-hidden shadow-[0_1px_3px_rgba(15,33,55,0.04)]">
      {/* Selected Shop Summary */}
      <div className="p-4 sm:p-5 border-b border-[#E6ECF2]">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs text-[#526378] flex flex-wrap items-center gap-1.5">
              <span className="font-mono font-semibold text-[#0B5CAD]">{selectedShop.unitCode}</span>
              <span aria-hidden="true">·</span>
              <span>{FLOOR_LABELS[selectedShop.floor]}</span>
              <span aria-hidden="true">·</span>
              <span>{selectedShop.wing}</span>
            </p>
            <h3 className="mt-1 font-display text-lg font-bold text-[#0F2137] leading-snug">
              {selectedShop.name}
            </h3>
            <p className="mt-1 text-xs text-[#526378] leading-relaxed">{selectedShop.description}</p>
          </div>
          <button
            type="button"
            onClick={onClearRoute}
            aria-label="Clear selected shop and route"
            className="h-8 w-8 rounded-lg inline-flex items-center justify-center text-[#526378] hover:text-[#0F2137] hover:bg-[#EEF3F8] transition-colors shrink-0 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Route Meta Row (clean unboxed metrics with tabular figures) */}
        <div className="mt-4 pt-3.5 border-t border-[#EDF1F5] grid grid-cols-3 gap-3">
          <div>
            <p className="text-[11px] text-[#526378] flex items-center gap-1">
              <Footprints className="h-3.5 w-3.5 text-[#0B5CAD]" />
              <span>Distance</span>
            </p>
            <p className="mt-0.5 font-mono text-sm font-semibold text-[#0F2137] tabular-nums">
              ~{route.totalMeters} m
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[#526378] flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-[#0B5CAD]" />
              <span>Est. Walk</span>
            </p>
            <p className="mt-0.5 font-mono text-sm font-semibold text-[#0F2137] tabular-nums">
              ~{route.estimatedMinutes} min
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[#526378] flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-[#C2640A]" />
              <span>Hours</span>
            </p>
            <p className="mt-0.5 text-xs font-medium text-[#0F2137] truncate" title={selectedShop.hours}>
              {selectedShop.hours.split('–')[0].trim()}–{selectedShop.hours.split('–')[1]?.trim() || ''}
            </p>
          </div>
        </div>

        {route.isCrossFloor && (
          <div className="mt-3 flex items-center justify-between gap-2 text-xs bg-[#E8F1FB] text-[#084482] rounded-lg px-3 py-2">
            <span className="flex items-center gap-1.5 font-medium">
              {route.destination.floor === 'L1' ? (
                <ArrowUp className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <ArrowDown className="h-3.5 w-3.5 shrink-0" />
              )}
              <span>Use {route.transferName} to reach {selectedShop.floor}</span>
            </span>
            <button
              type="button"
              onClick={() => onFloorChange(selectedShop.floor)}
              className="font-semibold underline underline-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              View {selectedShop.floor}
            </button>
          </div>
        )}
      </div>

      {/* Segmented Switcher: Shops Along Route vs Step-by-Step */}
      <div className="px-4 pt-3 pb-2 bg-[#FAFBFD] border-b border-[#E6ECF2]">
        <div className="grid grid-cols-2 gap-1 p-1 bg-[#EBF0F5] rounded-lg">
          <button
            type="button"
            onClick={() => setTab('along')}
            className={`py-1.5 px-2.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center justify-center gap-1.5 ${
              tab === 'along' ? 'bg-white text-[#0B5CAD] shadow-xs' : 'text-[#526378] hover:text-[#0F2137]'
            }`}
          >
            <Store className="h-3.5 w-3.5" />
            <span>Along Route ({route.shopsAlongRoute.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('steps')}
            className={`py-1.5 px-2.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center justify-center gap-1.5 ${
              tab === 'steps' ? 'bg-white text-[#0B5CAD] shadow-xs' : 'text-[#526378] hover:text-[#0F2137]'
            }`}
          >
            <Route className="h-3.5 w-3.5" />
            <span>Directions ({route.steps.length})</span>
          </button>
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="mall-scroll max-h-[300px] overflow-y-auto divide-y divide-[#EDF1F5]">
        {tab === 'along' ? (
          route.shopsAlongRoute.length === 0 ? (
            <div className="p-4 text-xs text-[#526378] leading-relaxed">
              This is a direct short path with no other sample shops positioned between your starting point and{' '}
              <span className="font-medium text-[#0F2137]">{selectedShop.name}</span>.
            </div>
          ) : (
            route.shopsAlongRoute.map((item) => (
              <button
                key={item.shop.id}
                type="button"
                onClick={() => onSelectShop(item.shop)}
                className="w-full text-left px-4 py-3 hover:bg-[#F4F8FC] transition-colors flex items-center justify-between gap-3 cursor-pointer"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <span className="mt-0.5 h-5.5 w-5.5 rounded-full bg-[#0B5CAD] text-white font-mono text-[10px] font-bold inline-flex items-center justify-center shrink-0">
                    {item.orderIndex}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#0F2137] truncate">{item.shop.name}</p>
                    <p className="text-xs text-[#526378] truncate">
                      {item.shop.category} · {item.shop.floor} · {item.sideHint}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-[11px] text-[#526378] tabular-nums whitespace-nowrap shrink-0">
                  {item.distanceFromStart} m
                </span>
              </button>
            ))
          )
        ) : (
          <ol className="divide-y divide-[#EDF1F5]">
            {route.steps.map((step, index) => (
              <li key={step.id} className="px-4 py-3 flex items-start gap-3 text-xs leading-relaxed">
                <span
                  className={`mt-0.5 h-5 w-5 rounded-full font-mono text-[10px] font-bold inline-flex items-center justify-center shrink-0 ${
                    index === 0
                      ? 'bg-[#0B5CAD] text-white'
                      : index === route.steps.length - 1
                        ? 'bg-[#C2640A] text-white'
                        : step.isTransfer
                          ? 'bg-[#083A6E] text-white'
                          : 'bg-[#E6ECF2] text-[#0F2137]'
                  }`}
                >
                  {index === 0 ? 'A' : index === route.steps.length - 1 ? 'B' : index}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[#0F2137] font-medium">{step.text}</p>
                  <p className="mt-0.5 text-[11px] text-[#526378] flex flex-wrap items-center gap-2">
                    <span>{FLOOR_LABELS[step.floor]}</span>
                    {step.distanceMeters ? (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">~{step.distanceMeters} m</span>
                      </>
                    ) : null}
                    {step.isTransfer && step.targetFloor && activeFloor !== step.targetFloor && (
                      <button
                        type="button"
                        onClick={() => onFloorChange(step.targetFloor!)}
                        className="text-[#0B5CAD] font-semibold underline underline-offset-2 cursor-pointer"
                      >
                        Switch map to {step.targetFloor}
                      </button>
                    )}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>
      {onChangeSearch && (
        <div className="px-4 py-2.5 bg-[#FAFBFD] border-t border-[#E6ECF2] flex items-center justify-between text-xs">
          <span className="text-[#526378]">Want a different store?</span>
          <button
            type="button"
            onClick={onChangeSearch}
            className="text-[#0B5CAD] font-semibold hover:underline underline-offset-2 cursor-pointer"
          >
            Search another shop
          </button>
        </div>
      )}
    </div>
  );
}
