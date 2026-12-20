import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Clock,
  Compass,
  Footprints,
  Info,
  Minus,
  Plus,
  RotateCcw,
} from 'lucide-react';
import {
  FLOOR_LABELS,
  MAP_AMENITIES,
  SHOPS,
  STARTING_POINTS,
  type FloorId,
  type GraphNode,
  type Shop,
  type StartingPoint,
} from '../data/mallData';
import type { ComputedRoute } from '../lib/routing';

interface MallMapProps {
  activeFloor: FloorId;
  onFloorChange: (floor: FloorId) => void;
  selectedShop: Shop | null;
  onSelectShop: (shop: Shop) => void;
  startingPoint: StartingPoint;
  onSelectStartingPoint: (point: StartingPoint) => void;
  route: ComputedRoute | null;
  highlightedShopIds: Set<string>;
}

const VIEW_W = 1000;
const VIEW_H = 620;

interface ChevronMarker {
  x: number;
  y: number;
  angleDeg: number;
  key: string;
}

function shortShopName(name: string, maxChars: number): string[] {
  if (name.length <= maxChars) return [name];
  const words = name.split(' ');
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  if (lines.length <= 2) return lines;
  return [lines[0], `${lines[1].slice(0, Math.max(1, maxChars - 1))}…`];
}

/**
 * Generates evenly spaced directional chevron arrow markers along a route polyline
 * so visitors can instantly tell which direction to walk even with reduced motion.
 */
function buildRouteChevrons(nodes: GraphNode[], segmentIndex: number): ChevronMarker[] {
  const chevrons: ChevronMarker[] = [];
  const spacing = 58;
  const edgePadding = 28;

  for (let i = 0; i < nodes.length - 1; i++) {
    const a = nodes[i];
    const b = nodes[i + 1];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy);
    if (len < edgePadding * 1.4) continue;

    const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
    const usable = len - edgePadding * 2;
    const count = Math.max(1, Math.floor(usable / spacing) + 1);

    for (let k = 0; k < count; k++) {
      const t = count === 1 ? 0.5 : (edgePadding + (usable * k) / (count - 1)) / len;
      chevrons.push({
        x: a.x + dx * t,
        y: a.y + dy * t,
        angleDeg,
        key: `chev-${segmentIndex}-${i}-${k}`,
      });
    }
  }

  return chevrons;
}

/**
 * Finds the point on the selected shop's doorway-facing border nearest to its corridor door node,
 * so the highlighted route visibly connects into the shop entrance.
 */
function getShopEntrancePoint(shop: Shop, doorNode: GraphNode | undefined): { x: number; y: number } {
  const { x, y, w, h } = shop.rect;
  if (!doorNode) {
    return { x: x + w / 2, y: y + h / 2 };
  }
  const clampedX = Math.max(x + 8, Math.min(x + w - 8, doorNode.x));
  const clampedY = Math.max(y + 8, Math.min(y + h - 8, doorNode.y));

  // Snap to the closest face toward the corridor node
  const distTop = Math.abs(doorNode.y - y);
  const distBottom = Math.abs(doorNode.y - (y + h));
  const distLeft = Math.abs(doorNode.x - x);
  const distRight = Math.abs(doorNode.x - (x + w));
  const minDist = Math.min(distTop, distBottom, distLeft, distRight);

  if (minDist === distTop) return { x: clampedX, y };
  if (minDist === distBottom) return { x: clampedX, y: y + h };
  if (minDist === distLeft) return { x, y: clampedY };
  return { x: x + w, y: clampedY };
}

function getStartCalloutOffset(pt: StartingPoint): { dx: number; dy: number; anchor: 'start' | 'middle' | 'end' } {
  if (pt.y < 110) return { dx: 0, dy: 28, anchor: 'middle' }; // North lobby — place below
  if (pt.y > 500) return { dx: 0, dy: -26, anchor: 'middle' }; // South gate 1 — place above
  if (pt.x < 120) return { dx: 22, dy: -20, anchor: 'start' }; // West gate 3 — place top-right
  if (pt.x > 880) return { dx: -22, dy: -20, anchor: 'end' }; // East gate 2 — place top-left
  return { dx: 0, dy: -28, anchor: 'middle' }; // Central atrium
}

export function MallMap({
  activeFloor,
  onFloorChange,
  selectedShop,
  onSelectShop,
  startingPoint,
  onSelectStartingPoint,
  route,
  highlightedShopIds,
}: MallMapProps) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [hoveredShopId, setHoveredShopId] = useState<string | null>(null);
  const dragState = useRef<{ active: boolean; x: number; y: number; panX: number; panY: number }>({
    active: false,
    x: 0,
    y: 0,
    panX: 0,
    panY: 0,
  });

  const floorShops = SHOPS.filter((shop) => shop.floor === activeFloor);
  const floorStarts = STARTING_POINTS.filter((pt) => pt.floor === activeFloor);
  const floorAmenities = MAP_AMENITIES.filter((a) => a.floor === 'BOTH' || a.floor === activeFloor);

  const floorRouteSegments = route ? route.segments.filter((seg) => seg.floor === activeFloor) : [];
  const alongByShopId = new Map(
    (route?.shopsAlongRoute ?? [])
      .filter((item) => item.floor === activeFloor)
      .map((item) => [item.shop.id, item.orderIndex])
  );

  const destinationOnThisFloor = selectedShop?.floor === activeFloor;
  const startOnThisFloor = startingPoint.floor === activeFloor;
  const transferNode = route?.isCrossFloor ? route.transferNode : null;
  const transferTargetFloor = route?.isCrossFloor ? route.destination.floor : null;
  const hoveredShop = hoveredShopId ? SHOPS.find((s) => s.id === hoveredShopId) : null;
  const hasActiveRoute = Boolean(route && selectedShop);

  const destinationDoorNode =
    destinationOnThisFloor && route
      ? route.nodes[route.nodes.length - 1]
      : undefined;
  const destinationEntrancePt =
    destinationOnThisFloor && selectedShop
      ? getShopEntrancePoint(selectedShop, destinationDoorNode)
      : null;

  const clampPan = (x: number, y: number, targetZoom: number) => {
    const limitX = (VIEW_W * (targetZoom - 1)) / 2;
    const limitY = (VIEW_H * (targetZoom - 1)) / 2;
    return {
      x: Math.max(-limitX, Math.min(limitX, x)),
      y: Math.max(-limitY, Math.min(limitY, y)),
    };
  };

  const handleZoomIn = () => {
    setZoom((prev) => {
      const next = Math.min(2.2, Number((prev + 0.3).toFixed(2)));
      setPan((p) => clampPan(p.x, p.y, next));
      return next;
    });
  };

  const handleZoomOut = () => {
    setZoom((prev) => {
      const next = Math.max(1, Number((prev - 0.3).toFixed(2)));
      setPan((p) => (next === 1 ? { x: 0, y: 0 } : clampPan(p.x, p.y, next)));
      return next;
    });
  };

  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handlePointerDown = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (zoom <= 1) return;
    dragState.current = {
      active: true,
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (!dragState.current.active || zoom <= 1) return;
    const dx = e.clientX - dragState.current.x;
    const dy = e.clientY - dragState.current.y;
    setPan(clampPan(dragState.current.panX + dx * 1.15, dragState.current.panY + dy * 1.15, zoom));
  };

  const handlePointerUp = () => {
    dragState.current.active = false;
  };

  const transformString = `translate(${VIEW_W / 2 + pan.x} ${VIEW_H / 2 + pan.y}) scale(${zoom}) translate(${-VIEW_W / 2} ${-VIEW_H / 2})`;

  return (
    <div className="bg-white border border-[#D8E2EC] rounded-2xl overflow-hidden flex flex-col shadow-[0_1px_3px_rgba(15,33,55,0.04)]">
      {/* Map Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-[#E6ECF2] bg-[#FAFBFD]">
        <div className="flex items-center gap-1 p-1 bg-[#EBF0F5] rounded-lg" role="tablist" aria-label="Mall floors">
          {(['GF', 'L1'] as FloorId[]).map((floor) => {
            const isActive = activeFloor === floor;
            const hasDestination = selectedShop?.floor === floor;
            const hasStart = startingPoint.floor === floor;
            return (
              <button
                key={floor}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onFloorChange(floor)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                  isActive
                    ? 'bg-white text-[#0B5CAD] shadow-xs'
                    : 'text-[#526378] hover:text-[#0F2137]'
                }`}
              >
                <span>{FLOOR_LABELS[floor]}</span>
                <span className="font-mono text-[11px] opacity-80">({floor})</span>
                {hasDestination && !isActive && (
                  <span className="text-[10px] font-semibold text-[#C2640A]">· Shop</span>
                )}
                {!hasDestination && hasStart && !isActive && (
                  <span className="text-[10px] font-semibold text-[#0B5CAD]">· Start</span>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleZoomOut}
            disabled={zoom <= 1}
            aria-label="Zoom out map"
            className="h-8 w-8 inline-flex items-center justify-center rounded-md border border-[#D9E2EC] bg-white text-[#0F2137] hover:bg-[#EEF3F8] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="font-mono text-[11px] text-[#526378] tabular-nums w-10 text-center">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={handleZoomIn}
            disabled={zoom >= 2.2}
            aria-label="Zoom in map"
            className="h-8 w-8 inline-flex items-center justify-center rounded-md border border-[#D9E2EC] bg-white text-[#0F2137] hover:bg-[#EEF3F8] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleResetView}
            aria-label="Reset map view"
            className="h-8 px-2.5 inline-flex items-center gap-1.5 rounded-md border border-[#D9E2EC] bg-white text-xs font-medium text-[#0F2137] hover:bg-[#EEF3F8] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Clear Route Overview Bar Above the Map */}
      {route && selectedShop ? (
        <div className="px-4 py-2.5 bg-[#F4F8FC] border-b border-[#DCE7F3] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs min-w-0">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#0B5CAD] whitespace-nowrap">
              <span className="inline-flex h-4.5 w-4.5 items-center justify-center rounded-full bg-[#0B5CAD] text-white font-mono text-[9.5px] font-bold">
                A
              </span>
              <span>{startingPoint.shortLabel}</span>
              <span className="font-mono text-[10px] font-normal text-[#526378]">({startingPoint.floor})</span>
            </span>

            <ArrowRight className="h-3.5 w-3.5 text-[#7A8DA3] shrink-0" />

            <span className="inline-flex items-center gap-1.5 font-semibold text-[#9C4E06] whitespace-nowrap">
              <span className="inline-flex h-4.5 w-4.5 items-center justify-center rounded-full bg-[#C2640A] text-white font-mono text-[9.5px] font-bold">
                B
              </span>
              <span className="truncate max-w-[180px] sm:max-w-none">{selectedShop.name}</span>
              <span className="font-mono text-[10px] font-normal text-[#6B5036]">({selectedShop.unitCode})</span>
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs text-[#334155] shrink-0">
            <span className="inline-flex items-center gap-1 font-mono font-semibold tabular-nums">
              <Footprints className="h-3.5 w-3.5 text-[#0B5CAD]" />
              <span>~{route.totalMeters} m</span>
            </span>
            <span className="inline-flex items-center gap-1 font-mono font-semibold tabular-nums">
              <Clock className="h-3.5 w-3.5 text-[#0B5CAD]" />
              <span>~{route.estimatedMinutes} min</span>
            </span>
          </div>
        </div>
      ) : (
        <div className="px-4 py-2.5 bg-[#F8FAFC] border-b border-[#E6ECF2] text-xs text-[#526378] flex flex-wrap items-center justify-between gap-2">
          <span>
            Starting point:{' '}
            <strong className="text-[#0F2137]">{startingPoint.name}</strong> ({FLOOR_LABELS[startingPoint.floor]})
          </span>
          <span>Click any shop unit or search to highlight a walking route.</span>
        </div>
      )}

      {/* Multi-floor Step Selector Banner */}
      {route?.isCrossFloor && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 bg-[#E8F1FB] border-b border-[#C6DDF5] text-xs text-[#084482]">
          <div className="flex items-center gap-2 font-medium">
            {route.destination.floor === 'L1' ? (
              <ArrowUp className="h-4 w-4 shrink-0" />
            ) : (
              <ArrowDown className="h-4 w-4 shrink-0" />
            )}
            <span>
              2-floor route via <strong>{route.transferName}</strong> ({route.start.floor} → {route.destination.floor}).
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onFloorChange(route.start.floor)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeFloor === route.start.floor
                  ? 'bg-[#0B5CAD] text-white'
                  : 'bg-white text-[#0B5CAD] border border-[#BFD7F2] hover:bg-[#F3F8FE]'
              }`}
            >
              1. Start ({route.start.floor})
            </button>
            <button
              type="button"
              onClick={() => onFloorChange(route.destination.floor)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeFloor === route.destination.floor
                  ? 'bg-[#C2640A] text-white'
                  : 'bg-white text-[#9C4E06] border border-[#E7C9AA] hover:bg-[#FDF6EE]'
              }`}
            >
              2. Shop ({route.destination.floor})
            </button>
          </div>
        </div>
      )}

      {/* Interactive Architectural SVG Canvas */}
      <div className="relative bg-[#ECF1F6] w-full aspect-[1000/620] min-h-[320px] sm:min-h-[400px] lg:min-h-[470px] overflow-hidden select-none">
        <svg
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          className={`w-full h-full block ${zoom > 1 ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'}`}
          role="img"
          aria-label={`Illustrative Oman Mall ${FLOOR_LABELS[activeFloor]} floor plan`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onPointerLeave={() => {
            handlePointerUp();
            setHoveredShopId(null);
          }}
        >
          <defs>
            <pattern id="atriumGrid" width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#D5E3F2" strokeWidth="0.9" />
            </pattern>
            <pattern id="mallFloorTile" width="32" height="32" patternUnits="userSpaceOnUse">
              <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#E4EAF0" strokeWidth="0.6" />
            </pattern>
            <filter id="pinShadow" x="-40%" y="-40%" width="180%" height="180%">
              <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#0F2137" floodOpacity="0.28" />
            </filter>
            <filter id="calloutShadow" x="-20%" y="-20%" width="140%" height="160%">
              <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#0F2137" floodOpacity="0.18" />
            </filter>
          </defs>

          <g transform={transformString}>
            {/* Subtle outer backdrop */}
            <rect x="0" y="0" width={VIEW_W} height={VIEW_H} fill="#ECF1F6" />

            {/* Outer Building Shell with crisp architectural double wall */}
            <rect
              x="40"
              y="40"
              width="920"
              height="540"
              rx="18"
              fill="#FFFFFF"
              stroke="#9FB3C8"
              strokeWidth="2.5"
            />
            <rect
              x="46"
              y="46"
              width="908"
              height="528"
              rx="14"
              fill="url(#mallFloorTile)"
              stroke="#DCE5EE"
              strokeWidth="1"
            />

            {/* Primary Walkable Corridors (subtle warm-white recessed pathways) */}
            <g fill="#F4F7FA" stroke="#E1E8F0" strokeWidth="1">
              <rect x="152" y="134" width="696" height="52" rx="4" />
              <rect x="152" y="434" width="696" height="52" rx="4" />
              <rect x="152" y="134" width="56" height="352" rx="4" />
              <rect x="792" y="134" width="56" height="352" rx="4" />
              <rect x="472" y="50" width="56" height="520" rx="4" />
              <rect x="50" y="282" width="900" height="56" rx="4" />
            </g>

            {/* Re-fill corridor intersections cleanly so no internal seam lines show */}
            <g fill="#F4F7FA">
              <rect x="153" y="135" width="694" height="50" rx="3" />
              <rect x="153" y="435" width="694" height="50" rx="3" />
              <rect x="153" y="135" width="54" height="350" rx="3" />
              <rect x="793" y="135" width="54" height="350" rx="3" />
              <rect x="473" y="51" width="54" height="518" rx="3" />
              <rect x="51" y="283" width="898" height="54" rx="3" />
            </g>

            {/* Central Atrium Skylight Opening */}
            <rect
              x="392"
              y="194"
              width="216"
              height="232"
              rx="16"
              fill={activeFloor === 'GF' ? '#EDF4FC' : '#E9F1FA'}
              stroke="#B2CBE6"
              strokeWidth="1.5"
              strokeDasharray={activeFloor === 'L1' ? '6 4' : undefined}
            />
            <rect x="402" y="204" width="196" height="212" rx="12" fill="url(#atriumGrid)" />
            {activeFloor === 'GF' && (
              <g stroke="#CEE0F2" strokeWidth="1" opacity="0.7">
                <line x1="402" y1="204" x2="598" y2="416" />
                <line x1="598" y1="204" x2="402" y2="416" />
              </g>
            )}
            <circle cx="500" cy="310" r="36" fill="#FFFFFF" stroke="#8FB4DC" strokeWidth="1.5" />
            <text
              x="500"
              y="306"
              textAnchor="middle"
              className="fill-[#0B5CAD] font-display text-[9px] font-bold tracking-wider"
            >
              CENTRAL
            </text>
            <text
              x="500"
              y="319"
              textAnchor="middle"
              className="fill-[#0B5CAD] font-display text-[9px] font-bold tracking-wider"
            >
              ATRIUM
            </text>

            {/* Wing Orientation Labels (hidden when a destination callout uses that edge) */}
            {!(destinationOnThisFloor && selectedShop && selectedShop.rect.y < 100) && (
              <text
                x="500"
                y="150"
                textAnchor="middle"
                className="fill-[#7A8DA3] text-[8.5px] font-semibold tracking-[0.14em]"
              >
                {activeFloor === 'GF' ? 'NORTH WING PROMENADE' : 'GALLERY NORTH PROMENADE'}
              </text>
            )}
            {!(destinationOnThisFloor && selectedShop && selectedShop.rect.y >= 480) && (
              <text
                x="500"
                y="477"
                textAnchor="middle"
                className="fill-[#7A8DA3] text-[8.5px] font-semibold tracking-[0.14em]"
              >
                {activeFloor === 'GF' ? 'SOUTH PROMENADE' : 'SOUTH COURT & OVERLOOK'}
              </text>
            )}
            <text
              x="180"
              y="310"
              textAnchor="middle"
              transform="rotate(-90 180 310)"
              className="fill-[#90A2B7] text-[8px] font-semibold tracking-[0.14em] pointer-events-none"
            >
              WEST
            </text>
            <text
              x="820"
              y="310"
              textAnchor="middle"
              transform="rotate(90 820 310)"
              className="fill-[#90A2B7] text-[8px] font-semibold tracking-[0.14em] pointer-events-none"
            >
              EAST
            </text>

            {/* Entrance Doorway Architectural Notches */}
            <g className="pointer-events-none">
              <rect x="468" y="36" width="64" height="9" rx="2.5" fill="#0B5CAD" />
              {activeFloor === 'GF' && (
                <>
                  <rect x="466" y="575" width="68" height="9" rx="2.5" fill="#0B5CAD" />
                  <rect x="955" y="278" width="9" height="64" rx="2.5" fill="#0B5CAD" />
                  <rect x="36" y="278" width="9" height="64" rx="2.5" fill="#0B5CAD" />
                </>
              )}
            </g>

            {/* Shop Footprint Units */}
            {floorShops.map((shop) => {
              const isSelected = selectedShop?.id === shop.id;
              const isAlong = alongByShopId.has(shop.id);
              const alongOrder = alongByShopId.get(shop.id);
              const isSearchMatch = highlightedShopIds.has(shop.id);
              const isHovered = hoveredShopId === shop.id;

              // Gently calm unrelated shops when a route is active so Start -> Route -> Shop pops
              let fill = hasActiveRoute ? '#F6F8FB' : '#EFF4FA';
              let stroke = hasActiveRoute ? '#D3DCE6' : '#C2D0DF';
              let strokeWidth = 1.2;
              let textColor = hasActiveRoute ? '#4C5E73' : '#1E324B';
              let codeColor = hasActiveRoute ? '#8495A8' : '#64768C';

              if (isSearchMatch && !isSelected) {
                fill = '#E8F2FC';
                stroke = '#3E82C7';
                strokeWidth = 1.8;
                textColor = '#0F2137';
                codeColor = '#0B5CAD';
              }
              if (isAlong && !isSelected) {
                fill = '#E3EFFC';
                stroke = '#0B5CAD';
                strokeWidth = 1.9;
                textColor = '#0A2C52';
                codeColor = '#0B5CAD';
              }
              if (isHovered && !isSelected) {
                fill = '#D9EAFA';
                stroke = '#0B5CAD';
                strokeWidth = 2.2;
                textColor = '#0F2137';
                codeColor = '#0B5CAD';
              }
              if (isSelected) {
                fill = '#FFF1E2';
                stroke = '#C2640A';
                strokeWidth = 3;
                textColor = '#6B3404';
                codeColor = '#A65307';
              }

              const cx = shop.rect.x + shop.rect.w / 2;
              const cy = shop.rect.y + shop.rect.h / 2;
              const maxChars = shop.rect.w < 96 ? 10 : shop.rect.w < 120 ? 12 : shop.rect.w < 146 ? 15 : 20;
              const lines = shortShopName(shop.name, maxChars);
              const fontSize = shop.rect.w < 96 ? 8.5 : shop.rect.w < 120 ? 9.5 : 10.5;

              return (
                <g
                  key={shop.id}
                  onClick={() => onSelectShop(shop)}
                  onPointerEnter={() => setHoveredShopId(shop.id)}
                  onPointerLeave={() => setHoveredShopId(null)}
                  className="cursor-pointer"
                  role="button"
                  tabIndex={0}
                  aria-label={`${shop.name}, Unit ${shop.unitCode}, ${shop.wing}, ${shop.category}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectShop(shop);
                    }
                  }}
                >
                  {/* Soft amber spotlight ring around selected shop */}
                  {isSelected && (
                    <rect
                      x={shop.rect.x - 4}
                      y={shop.rect.y - 4}
                      width={shop.rect.w + 8}
                      height={shop.rect.h + 8}
                      rx="10"
                      fill="#C2640A"
                      fillOpacity="0.14"
                    />
                  )}
                  <rect
                    x={shop.rect.x}
                    y={shop.rect.y}
                    width={shop.rect.w}
                    height={shop.rect.h}
                    rx="7"
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={strokeWidth}
                  />
                  {/* Unit Code */}
                  <text
                    x={cx}
                    y={lines.length === 1 ? cy - 7 : cy - 11}
                    textAnchor="middle"
                    className="font-mono font-medium pointer-events-none"
                    fill={codeColor}
                    fontSize="8"
                  >
                    {shop.unitCode}
                  </text>
                  {/* Shop Name */}
                  {lines.map((line, idx) => (
                    <text
                      key={`${shop.id}-l-${idx}`}
                      x={cx}
                      y={lines.length === 1 ? cy + 6 : cy + (idx === 0 ? 1 : 12)}
                      textAnchor="middle"
                      fill={textColor}
                      fontSize={fontSize}
                      fontWeight={isSelected ? 700 : 600}
                      className="pointer-events-none"
                    >
                      {line}
                    </text>
                  ))}

                  {/* Numbered marker for shops along the active route */}
                  {isAlong && alongOrder && (
                    <g className="pointer-events-none" transform={`translate(${shop.rect.x + 12}, ${shop.rect.y + 12})`}>
                      <circle r="9" fill="#0B5CAD" stroke="#FFFFFF" strokeWidth="1.8" />
                      <text
                        textAnchor="middle"
                        dy="3"
                        fill="#FFFFFF"
                        fontSize="8.5"
                        fontWeight="700"
                        className="font-mono"
                      >
                        {alongOrder}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}

            {/* Mall Amenities (Restrooms, Escalators, Elevators, Prayer) */}
            {floorAmenities.map((am) => {
              if (am.type === 'info' && startingPoint.id === 'central-atrium' && activeFloor === 'GF') {
                return null;
              }
              const isVertical = am.type === 'escalator' || am.type === 'elevator';
              return (
                <g key={am.id} className="pointer-events-none" transform={`translate(${am.x}, ${am.y})`}>
                  <rect
                    x={am.type === 'escalator' ? -25 : -20}
                    y="-9.5"
                    width={am.type === 'escalator' ? 50 : 40}
                    height="19"
                    rx="5"
                    fill={isVertical ? '#E8F1FB' : '#FFFFFF'}
                    stroke={isVertical ? '#7AA7D9' : '#C3D0DE'}
                    strokeWidth="1"
                  />
                  <text
                    textAnchor="middle"
                    dy="3"
                    fill={isVertical ? '#0B5CAD' : '#4A5D73'}
                    fontSize="7.5"
                    fontWeight="600"
                    className="font-mono"
                  >
                    {am.label}
                  </text>
                </g>
              );
            })}

            {/* Highlighted Shortest-Path Route Segments with Directional Chevrons */}
            {floorRouteSegments.map((seg, idx) => {
              const points = seg.nodes.map((n) => `${n.x},${n.y}`).join(' ');
              const chevrons = buildRouteChevrons(seg.nodes, idx);
              return (
                <g key={`route-seg-${idx}`} className="pointer-events-none">
                  {/* Outer cobalt corridor halo */}
                  <polyline
                    points={points}
                    fill="none"
                    stroke="#0B5CAD"
                    strokeOpacity="0.2"
                    strokeWidth="16"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {/* White contrast rim for readability over any floor line */}
                  <polyline
                    points={points}
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="9.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {/* Main high-contrast cobalt route stroke */}
                  <polyline
                    points={points}
                    fill="none"
                    stroke="#0B5CAD"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {/* Subtle animated flow dashes */}
                  <polyline
                    points={points}
                    fill="none"
                    stroke="#FFFFFF"
                    strokeOpacity="0.7"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="route-path-animated"
                  />
                  {/* Static directional chevron arrows pointing toward destination */}
                  {chevrons.map((c) => (
                    <g key={c.key} transform={`translate(${c.x}, ${c.y}) rotate(${c.angleDeg})`}>
                      <path
                        d="M -3.5 -4.5 L 2.5 0 L -3.5 4.5"
                        fill="none"
                        stroke="#FFFFFF"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </g>
                  ))}
                </g>
              );
            })}

            {/* Connector stem linking corridor node right into the selected shop doorway */}
            {destinationOnThisFloor && destinationDoorNode && destinationEntrancePt && (
              <g className="pointer-events-none">
                <line
                  x1={destinationDoorNode.x}
                  y1={destinationDoorNode.y}
                  x2={destinationEntrancePt.x}
                  y2={destinationEntrancePt.y}
                  stroke="#FFFFFF"
                  strokeWidth="7.5"
                  strokeLinecap="round"
                />
                <line
                  x1={destinationDoorNode.x}
                  y1={destinationDoorNode.y}
                  x2={destinationEntrancePt.x}
                  y2={destinationEntrancePt.y}
                  stroke="#C2640A"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                <circle
                  cx={destinationEntrancePt.x}
                  cy={destinationEntrancePt.y}
                  r="4.5"
                  fill="#C2640A"
                  stroke="#FFFFFF"
                  strokeWidth="1.8"
                />
              </g>
            )}

            {/* Clickable Entrance / Starting Point Markers */}
            {floorStarts.map((pt) => {
              const isCurrentStart = startingPoint.id === pt.id;
              const callout = getStartCalloutOffset(pt);
              const calloutText = `Start · ${pt.shortLabel}`;
              const pillW = Math.max(78, calloutText.length * 6.2 + 16);
              const rectX =
                callout.anchor === 'middle'
                  ? -pillW / 2
                  : callout.anchor === 'start'
                    ? 0
                    : -pillW;

              return (
                <g
                  key={pt.id}
                  transform={`translate(${pt.x}, ${pt.y})`}
                  onClick={() => onSelectStartingPoint(pt)}
                  className="cursor-pointer"
                  role="button"
                  tabIndex={0}
                  aria-label={`Set starting point to ${pt.name}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectStartingPoint(pt);
                    }
                  }}
                >
                  {isCurrentStart ? (
                    <>
                      <circle r="19" fill="#0B5CAD" fillOpacity="0.18" />
                      <circle r="12.5" fill="#0B5CAD" stroke="#FFFFFF" strokeWidth="2.8" filter="url(#pinShadow)" />
                      <text textAnchor="middle" dy="3.8" fill="#FFFFFF" fontSize="10.5" fontWeight="700" className="font-mono">
                        A
                      </text>
                      {/* Clean "Start" callout tag positioned inside map bounds */}
                      <g transform={`translate(${callout.dx}, ${callout.dy})`} className="pointer-events-none">
                        <rect
                          x={rectX}
                          y="-10"
                          width={pillW}
                          height="20"
                          rx="6"
                          fill="#083A6E"
                          stroke="#FFFFFF"
                          strokeWidth="1.2"
                          filter="url(#calloutShadow)"
                        />
                        <text
                          x={rectX + pillW / 2}
                          y="3.5"
                          textAnchor="middle"
                          fill="#FFFFFF"
                          fontSize="9"
                          fontWeight="600"
                        >
                          {calloutText}
                        </text>
                      </g>
                    </>
                  ) : (
                    <>
                      <rect
                        x="-30"
                        y="-10.5"
                        width="60"
                        height="21"
                        rx="10.5"
                        fill="#FFFFFF"
                        stroke="#0B5CAD"
                        strokeWidth="1.3"
                      />
                      <text textAnchor="middle" dy="3.2" fill="#0B5CAD" fontSize="8" fontWeight="600">
                        {pt.shortLabel}
                      </text>
                    </>
                  )}
                </g>
              );
            })}

            {/* Cross-floor Transfer Badge */}
            {transferNode && transferTargetFloor && (
              <g
                transform={`translate(${transferNode.x}, ${transferNode.y})`}
                onClick={() => onFloorChange(activeFloor === route?.start.floor ? transferTargetFloor : route!.start.floor)}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label={`Switch to ${FLOOR_LABELS[activeFloor === route?.start.floor ? transferTargetFloor : route!.start.floor]} at ${route?.transferName}`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onFloorChange(activeFloor === route?.start.floor ? transferTargetFloor : route!.start.floor);
                  }
                }}
              >
                <rect
                  x="-42"
                  y="-16"
                  width="84"
                  height="32"
                  rx="8"
                  fill="#083A6E"
                  stroke="#FFFFFF"
                  strokeWidth="2.2"
                  filter="url(#pinShadow)"
                />
                <text textAnchor="middle" y="-2" fill="#CBE2FB" fontSize="7.5" fontWeight="600" className="font-mono">
                  {activeFloor === route?.start.floor ? 'TRANSFER' : 'ARRIVE FROM'}
                </text>
                <text textAnchor="middle" y="10" fill="#FFFFFF" fontSize="9.5" fontWeight="700" className="font-mono">
                  {activeFloor === route?.start.floor
                    ? `${transferTargetFloor === 'L1' ? '↑' : '↓'} TO ${transferTargetFloor}`
                    : `${route?.start.floor === 'GF' ? '↓' : '↑'} ${route?.start.floor}`}
                </text>
              </g>
            )}

            {/* Selected Destination Pin (B) + Non-Overlapping Smart Callout Label */}
            {destinationOnThisFloor && selectedShop && (() => {
              const cx = selectedShop.rect.x + selectedShop.rect.w / 2;
              const isOuterNorth = selectedShop.rect.y < 100;
              const isOuterSouth = selectedShop.rect.y >= 480;
              const isInnerNorth = selectedShop.rect.y >= 190 && selectedShop.rect.y < 260;
              const isInnerSouth = selectedShop.rect.y >= 340 && selectedShop.rect.y < 430;

              let pinY = selectedShop.rect.y + 4;
              let calloutY = selectedShop.rect.y - 16;

              if (isOuterNorth) {
                pinY = selectedShop.rect.y + 4;
                calloutY = selectedShop.rect.y + selectedShop.rect.h + 10; // 140 (clear above route at 160)
              } else if (isInnerNorth) {
                pinY = selectedShop.rect.y + selectedShop.rect.h - 4;
                calloutY = selectedShop.rect.y + selectedShop.rect.h + 18; // open atrium edge
              } else if (isInnerSouth) {
                pinY = selectedShop.rect.y + 4;
                calloutY = selectedShop.rect.y - 16; // open atrium edge above shop
              } else if (isOuterSouth) {
                pinY = selectedShop.rect.y + selectedShop.rect.h - 4;
                calloutY = selectedShop.rect.y - 52; // 440 (clear below inner row & above route at 460)
              }

              const destLabel = `${selectedShop.name}`;
              const labelW = Math.min(180, Math.max(92, destLabel.length * 6.3 + 18));
              const clampedCenterX = Math.max(46 + labelW / 2, Math.min(954 - labelW / 2, cx));

              return (
                <g className="pointer-events-none">
                  {/* Callout label */}
                  <g transform={`translate(${clampedCenterX}, ${calloutY})`}>
                    <rect
                      x={-labelW / 2}
                      y="-10"
                      width={labelW}
                      height="20"
                      rx="6"
                      fill="#9C4E06"
                      stroke="#FFFFFF"
                      strokeWidth="1.4"
                      filter="url(#calloutShadow)"
                    />
                    <text textAnchor="middle" dy="3.5" fill="#FFFFFF" fontSize="9.2" fontWeight="700">
                      {destLabel.length > 24 ? `${destLabel.slice(0, 22)}…` : destLabel}
                    </text>
                  </g>

                  {/* B Pin */}
                  <g transform={`translate(${cx}, ${pinY})`}>
                    <circle r="19" fill="#C2640A" fillOpacity="0.2" />
                    <circle r="12.5" fill="#C2640A" stroke="#FFFFFF" strokeWidth="2.8" filter="url(#pinShadow)" />
                    <text textAnchor="middle" dy="3.8" fill="#FFFFFF" fontSize="10.5" fontWeight="700" className="font-mono">
                      B
                    </text>
                  </g>
                </g>
              );
            })()}

            {/* Subtle compass rose */}
            <g transform="translate(88, 536)" className="pointer-events-none">
              <circle r="16" fill="#FFFFFF" stroke="#D9E2EC" strokeWidth="1" />
              <text textAnchor="middle" y="-5" fill="#0B5CAD" fontSize="8" fontWeight="700" className="font-mono">
                N
              </text>
              <path d="M0 -3 L3.5 6 L0 3.5 L-3.5 6 Z" fill="#0B5CAD" />
            </g>

            {/* Floor label tag */}
            <text
              x="928"
              y="558"
              textAnchor="end"
              className="fill-[#7B8FA6] font-mono text-[10px] font-medium pointer-events-none"
            >
              {activeFloor} · DEMO PLAN
            </text>
          </g>
        </svg>

        {/* Floating Hover Tooltip */}
        {hoveredShop && (
          <div className="hidden sm:flex pointer-events-none absolute top-3 right-3 bg-white/95 border border-[#D9E2EC] shadow-sm rounded-lg px-3 py-2 text-xs max-w-[230px] flex-col gap-0.5">
            <span className="font-semibold text-[#0F2137] truncate">{hoveredShop.name}</span>
            <span className="text-[#526378]">
              {hoveredShop.unitCode} · {hoveredShop.category}
            </span>
            <span className="text-[11px] text-[#0B5CAD] font-medium">Click to route here</span>
          </div>
        )}

        {/* Helpful chip when start isn't on current floor and no route active */}
        {!route && !startOnThisFloor && (
          <div className="absolute bottom-3 left-3 bg-white/95 border border-[#D9E2EC] rounded-lg px-3 py-1.5 text-[11px] text-[#526378] flex items-center gap-1.5">
            <Compass className="h-3.5 w-3.5 text-[#0B5CAD]" />
            <span>Starting point is on {FLOOR_LABELS[startingPoint.floor]}.</span>
          </div>
        )}
      </div>

      {/* Legend & Illustrative Disclaimer Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 border-t border-[#E6ECF2] bg-white text-[11px] text-[#526378]">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-flex items-center justify-center h-4 w-4 rounded-full bg-[#0B5CAD] text-white font-mono text-[9px] font-bold">
              A
            </span>
            <span>Starting Point</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-flex items-center justify-center h-4 w-4 rounded-full bg-[#C2640A] text-white font-mono text-[9px] font-bold">
              B
            </span>
            <span>Selected Shop</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-flex items-center justify-center w-6 h-2 rounded-full bg-[#0B5CAD] text-white text-[7px] font-bold leading-none">
              ››
            </span>
            <span>Route &amp; Direction</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-flex items-center justify-center h-4 w-4 rounded-full bg-[#0B5CAD] text-white font-mono text-[9px] font-bold">
              1
            </span>
            <span>Along Route</span>
          </span>
        </div>

        <span className="inline-flex items-center gap-1.5 text-[#526378]">
          <Info className="h-3.5 w-3.5 shrink-0 text-[#0B5CAD]" />
          <span>Illustrative demo mall map · Not real-time indoor positioning</span>
        </span>
      </div>
    </div>
  );
}
