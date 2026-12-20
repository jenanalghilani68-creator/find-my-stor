import {
  FLOOR_LABELS,
  GRAPH_EDGES,
  GRAPH_NODES,
  SHOPS,
  type FloorId,
  type GraphNode,
  type Shop,
  type StartingPoint,
} from '../data/mallData.ts';

export interface RouteSegment {
  floor: FloorId;
  nodes: GraphNode[];
}

export interface RouteStep {
  id: string;
  floor: FloorId;
  text: string;
  distanceMeters?: number;
  isTransfer?: boolean;
  targetFloor?: FloorId;
}

export interface ShopAlongRoute {
  shop: Shop;
  orderIndex: number;
  floor: FloorId;
  sideHint: string;
  distanceFromStart: number;
}

export interface ComputedRoute {
  start: StartingPoint;
  destination: Shop;
  nodes: GraphNode[];
  segments: RouteSegment[];
  totalMeters: number;
  estimatedMinutes: number;
  isCrossFloor: boolean;
  transferNode: GraphNode | null;
  transferName: string | null;
  steps: RouteStep[];
  shopsAlongRoute: ShopAlongRoute[];
}

const nodeMap = new Map<string, GraphNode>(GRAPH_NODES.map((n) => [n.id, n]));

interface AdjEntry {
  to: string;
  meters: number;
  isVertical: boolean;
  instructionNote?: string;
}

const adjacency = new Map<string, AdjEntry[]>();
for (const node of GRAPH_NODES) {
  adjacency.set(node.id, []);
}
for (const edge of GRAPH_EDGES) {
  adjacency.get(edge.from)?.push({
    to: edge.to,
    meters: edge.meters,
    isVertical: Boolean(edge.isVertical),
    instructionNote: edge.instructionNote,
  });
  adjacency.get(edge.to)?.push({
    to: edge.from,
    meters: edge.meters,
    isVertical: Boolean(edge.isVertical),
    instructionNote: edge.instructionNote,
  });
}

function getWingDirection(from: GraphNode, to: GraphNode): string {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  if (Math.abs(dx) >= Math.abs(dy)) {
    return dx > 0 ? 'east' : 'west';
  }
  return dy > 0 ? 'south' : 'north';
}

function getTurnInstruction(prev: GraphNode, curr: GraphNode, next: GraphNode): string | null {
  const v1x = curr.x - prev.x;
  const v1y = curr.y - prev.y;
  const v2x = next.x - curr.x;
  const v2y = next.y - curr.y;

  const cross = v1x * v2y - v1y * v2x;
  const dot = v1x * v2x + v1y * v2y;
  const len1 = Math.hypot(v1x, v1y);
  const len2 = Math.hypot(v2x, v2y);
  if (len1 < 1 || len2 < 1) return null;

  const cosAngle = dot / (len1 * len2);
  if (cosAngle > 0.85) return null; // virtually straight

  // In SVG screen coords (y increases downward), positive cross = right turn
  return cross > 0 ? 'Turn right' : 'Turn left';
}

function getSideHint(shop: Shop, prev: GraphNode | undefined, curr: GraphNode, next: GraphNode | undefined): string {
  const centerX = shop.rect.x + shop.rect.w / 2;
  const centerY = shop.rect.y + shop.rect.h / 2;
  const refFrom = prev ?? curr;
  const refTo = next ?? curr;
  const dx = refTo.x - refFrom.x;
  const dy = refTo.y - refFrom.y;
  if (Math.hypot(dx, dy) < 1) {
    return shop.wing;
  }
  const vx = centerX - curr.x;
  const vy = centerY - curr.y;
  const cross = dx * vy - dy * vx;
  if (Math.abs(cross) < 40) return 'Ahead on route';
  return cross > 0 ? 'On your right' : 'On your left';
}

/**
 * Computes shortest route between a starting point and a shop across GF and L1 using Dijkstra's algorithm.
 */
export function computeRoute(start: StartingPoint, destination: Shop): ComputedRoute | null {
  const startId = start.nodeId;
  const endId = destination.doorNodeId;

  if (!nodeMap.has(startId) || !nodeMap.has(endId)) {
    return null;
  }

  const dist = new Map<string, number>();
  const prev = new Map<string, string | null>();
  const visited = new Set<string>();
  const queue: Array<{ id: string; d: number }> = [];

  for (const node of GRAPH_NODES) {
    dist.set(node.id, Infinity);
    prev.set(node.id, null);
  }
  dist.set(startId, 0);
  queue.push({ id: startId, d: 0 });

  while (queue.length > 0) {
    queue.sort((a, b) => a.d - b.d);
    const current = queue.shift()!;
    if (visited.has(current.id)) continue;
    visited.add(current.id);
    if (current.id === endId) break;

    const neighbors = adjacency.get(current.id) ?? [];
    for (const edge of neighbors) {
      if (visited.has(edge.to)) continue;
      const alt = current.d + edge.meters;
      if (alt < (dist.get(edge.to) ?? Infinity)) {
        dist.set(edge.to, alt);
        prev.set(edge.to, current.id);
        queue.push({ id: edge.to, d: alt });
      }
    }
  }

  const totalMeters = dist.get(endId) ?? Infinity;
  if (!Number.isFinite(totalMeters)) {
    return null;
  }

  const pathIds: string[] = [];
  let cursor: string | null = endId;
  while (cursor) {
    pathIds.unshift(cursor);
    cursor = prev.get(cursor) ?? null;
  }

  const nodes = pathIds.map((id) => nodeMap.get(id)!).filter(Boolean);
  if (nodes.length === 0) return null;

  // Group contiguous nodes into floor segments for clean SVG rendering
  const segments: RouteSegment[] = [];
  for (const node of nodes) {
    const last = segments[segments.length - 1];
    if (last && last.floor === node.floor) {
      last.nodes.push(node);
    } else {
      segments.push({ floor: node.floor, nodes: [node] });
    }
  }

  // Identify floor transfer point if route spans GF and L1
  let transferNode: GraphNode | null = null;
  let transferName: string | null = null;
  for (let i = 0; i < nodes.length - 1; i++) {
    const a = nodes[i];
    const b = nodes[i + 1];
    if (a.floor !== b.floor) {
      transferNode = a;
      const matchEdge = (adjacency.get(a.id) ?? []).find((e) => e.to === b.id);
      transferName = matchEdge?.instructionNote ?? a.transferLabel ?? 'Escalators / Lift';
      break;
    }
  }

  const isCrossFloor = start.floor !== destination.floor;

  // Build plain-English turn-by-turn directions
  const steps: RouteStep[] = [];
  steps.push({
    id: 'step-start',
    floor: start.floor,
    text: `Start at ${start.name} (${FLOOR_LABELS[start.floor]}).`,
  });

  if (nodes.length === 1) {
    steps.push({
      id: 'step-arrive',
      floor: destination.floor,
      text: `${destination.name} (${destination.unitCode}) is right beside your starting point.`,
    });
  } else {
    let accumulated = 0;
    let segStartIndex = 0;

    for (let i = 0; i < nodes.length - 1; i++) {
      const a = nodes[i];
      const b = nodes[i + 1];
      const edge = (adjacency.get(a.id) ?? []).find((e) => e.to === b.id);
      const edgeMeters = edge?.meters ?? 0;

      if (a.floor !== b.floor) {
        if (accumulated > 0) {
          const dir = getWingDirection(nodes[segStartIndex], a);
          const targetLabel = a.label ? `to ${a.label}` : `along the ${dir} corridor`;
          steps.push({
            id: `step-walk-${i}`,
            floor: a.floor,
            text: `Walk ${dir} ${targetLabel}.`,
            distanceMeters: Math.round(accumulated),
          });
          accumulated = 0;
        }
        const verb = b.floor === 'L1' ? 'Take the' : 'Take the';
        const directionWord = b.floor === 'L1' ? 'up to' : 'down to';
        steps.push({
          id: `step-transfer-${i}`,
          floor: a.floor,
          targetFloor: b.floor,
          isTransfer: true,
          text: `${verb} ${edge?.instructionNote ?? 'Central Escalators'} ${directionWord} ${FLOOR_LABELS[b.floor]}.`,
          distanceMeters: edgeMeters,
        });
        segStartIndex = i + 1;
        continue;
      }

      accumulated += edgeMeters;

      const nextNode = nodes[i + 2];
      if (nextNode && nextNode.floor === b.floor) {
        const turn = getTurnInstruction(a, b, nextNode);
        if (turn) {
          const dir = getWingDirection(nodes[segStartIndex], b);
          steps.push({
            id: `step-turn-${i}`,
            floor: b.floor,
            text: `Head ${dir}${b.label ? ` to ${b.label}` : ''}, then ${turn.toLowerCase()}.`,
            distanceMeters: Math.round(accumulated),
          });
          accumulated = 0;
          segStartIndex = i + 1;
        }
      }
    }

    if (accumulated > 0) {
      const lastFloor = destination.floor;
      const dir = getWingDirection(nodes[segStartIndex], nodes[nodes.length - 1]);
      steps.push({
        id: 'step-final-walk',
        floor: lastFloor,
        text: `Continue ${dir} toward ${destination.wing}.`,
        distanceMeters: Math.round(accumulated),
      });
    }

    steps.push({
      id: 'step-arrive',
      floor: destination.floor,
      text: `Arrive at ${destination.name} (Unit ${destination.unitCode}, ${FLOOR_LABELS[destination.floor]}).`,
    });
  }

  // Dynamically identify shops passed along the route in exact walking order
  const pathIndexByNode = new Map<string, number>();
  nodes.forEach((node, idx) => {
    pathIndexByNode.set(node.id, idx);
  });

  const cumulativeDist = new Map<string, number>();
  cumulativeDist.set(nodes[0].id, 0);
  for (let i = 0; i < nodes.length - 1; i++) {
    const a = nodes[i];
    const b = nodes[i + 1];
    const edge = (adjacency.get(a.id) ?? []).find((e) => e.to === b.id);
    cumulativeDist.set(b.id, (cumulativeDist.get(a.id) ?? 0) + (edge?.meters ?? 0));
  }

  const shopsAlongRoute: ShopAlongRoute[] = [];
  const seenShopIds = new Set<string>();

  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    const prevNode = i > 0 ? nodes[i - 1] : undefined;
    const nextNode = i < nodes.length - 1 ? nodes[i + 1] : undefined;

    for (const shop of SHOPS) {
      if (shop.id === destination.id || seenShopIds.has(shop.id)) continue;
      if (shop.floor !== node.floor) continue;
      if (shop.doorNodeId === node.id) {
        seenShopIds.add(shop.id);
        shopsAlongRoute.push({
          shop,
          orderIndex: shopsAlongRoute.length + 1,
          floor: shop.floor,
          sideHint: getSideHint(shop, prevNode, node, nextNode),
          distanceFromStart: Math.round(cumulativeDist.get(node.id) ?? 0),
        });
      }
    }
  }

  // Average relaxed indoor walking speed ~ 65 meters/min
  const estimatedMinutes = Math.max(1, Math.round(totalMeters / 65));

  return {
    start,
    destination,
    nodes,
    segments,
    totalMeters: Math.round(totalMeters),
    estimatedMinutes,
    isCrossFloor,
    transferNode,
    transferName,
    steps,
    shopsAlongRoute,
  };
}

function normalizeSearchText(value: string): string {
  return value
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[-_/.,'’"]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function compactCode(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, '');
}

/**
 * Case-insensitive, punctuation-tolerant search across shop name, unit code, category,
 * wing, floor, description, and keywords with relevance ranking.
 */
export function searchShops(query: string, category: string = 'All'): Shop[] {
  const normalizedQuery = normalizeSearchText(query);
  const compactQuery = compactCode(query);

  const candidates = SHOPS.filter((shop) => category === 'All' || shop.category === category);
  if (!normalizedQuery) {
    return candidates;
  }

  const tokens = normalizedQuery.split(' ').filter(Boolean);
  const scored: Array<{ shop: Shop; score: number }> = [];

  for (const shop of candidates) {
    const normName = normalizeSearchText(shop.name);
    const normCode = normalizeSearchText(shop.unitCode);
    const compactShopCode = compactCode(shop.unitCode);
    const normCategory = normalizeSearchText(shop.category);
    const normWing = normalizeSearchText(shop.wing);
    const normFloor = shop.floor === 'GF' ? 'ground floor gf level 0' : 'first floor l1 level 1';
    const normKeywords = shop.keywords.map((k) => normalizeSearchText(k)).join(' ');
    const normDesc = normalizeSearchText(shop.description);

    const fullHaystack = `${normName} ${normCode} ${compactShopCode} ${normCategory} ${normWing} ${normFloor} ${normKeywords} ${normDesc}`;
    const fullMatch = tokens.every((token) => fullHaystack.includes(token)) || (compactQuery.length >= 3 && compactShopCode === compactQuery);

    if (!fullMatch) {
      continue;
    }

    let score = 0;
    if (normName === normalizedQuery) {
      score = 1000;
    } else if (compactQuery.length >= 3 && compactShopCode === compactQuery) {
      score = 950;
    } else if (normName.startsWith(normalizedQuery)) {
      score = 800;
    } else if (tokens.every((token) => normName.includes(token))) {
      score = 700;
    } else if (normName.includes(normalizedQuery)) {
      score = 600;
    } else if (tokens.every((token) => `${normName} ${normCategory} ${normWing} ${normFloor}`.includes(token))) {
      score = 350;
    } else if (tokens.every((token) => `${normKeywords} ${normCategory}`.includes(token))) {
      score = 220;
    } else {
      score = 100;
    }

    scored.push({ shop, score });
  }

  scored.sort((a, b) => b.score - a.score || a.shop.name.localeCompare(b.shop.name));
  return scored.map((entry) => entry.shop);
}
