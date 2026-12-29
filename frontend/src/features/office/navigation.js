import { obstacles, officeBounds } from "./layout";

export const AGENT_RADIUS = 0.28;
const CELL = 0.2;
const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

export function pointBlocked(
  point,
  blockers = obstacles,
  padding = AGENT_RADIUS,
) {
  if (
    point[0] < officeBounds.minX ||
    point[0] > officeBounds.maxX ||
    point[1] < officeBounds.minZ ||
    point[1] > officeBounds.maxZ
  )
    return true;
  return blockers.some(
    (item) =>
      Math.abs(point[0] - item.x) < item.width / 2 + padding &&
      Math.abs(point[1] - item.z) < item.depth / 2 + padding,
  );
}

export function segmentClear(
  from,
  to,
  blockers = obstacles,
  padding = AGENT_RADIUS,
) {
  const count = Math.max(1, Math.ceil(distance(from, to) / 0.07));
  for (let step = 0; step <= count; step++) {
    const progress = step / count;
    if (
      pointBlocked(
        [
          from[0] + (to[0] - from[0]) * progress,
          from[1] + (to[1] - from[1]) * progress,
        ],
        blockers,
        padding,
      )
    )
      return false;
  }
  return true;
}

export function findPath(from, to, blockers = obstacles) {
  if (pointBlocked(to, blockers)) return null;
  if (segmentClear(from, to, blockers)) return [[...to]];
  const columns =
    Math.floor((officeBounds.maxX - officeBounds.minX) / CELL) + 1;
  const rows = Math.floor((officeBounds.maxZ - officeBounds.minZ) / CELL) + 1;
  const key = (x, z) => z * columns + x;
  const world = (x, z) => [
    officeBounds.minX + x * CELL,
    officeBounds.minZ + z * CELL,
  ];
  const nearest = (point) => {
    const x = Math.round((point[0] - officeBounds.minX) / CELL);
    const z = Math.round((point[1] - officeBounds.minZ) / CELL);
    let best = null;
    for (let dx = -3; dx <= 3; dx++)
      for (let dz = -3; dz <= 3; dz++) {
        const cell = world(x + dx, z + dz);
        if (
          !pointBlocked(cell, blockers) &&
          segmentClear(point, cell, blockers) &&
          (!best || distance(cell, point) < best.distance)
        )
          best = { x: x + dx, z: z + dz, distance: distance(cell, point) };
      }
    return best;
  };
  const start = nearest(from);
  const goal = nearest(to);
  if (!start || !goal) return null;
  const startKey = key(start.x, start.z);
  const open = [
    {
      ...start,
      key: startKey,
      g: 0,
      f: Math.hypot(start.x - goal.x, start.z - goal.z),
    },
  ];
  const costs = new Map([[startKey, 0]]);
  const parents = new Map();
  const visited = new Set();
  let end = null;
  while (open.length) {
    let best = 0;
    for (let index = 1; index < open.length; index++)
      if (open[index].f < open[best].f) best = index;
    const current = open.splice(best, 1)[0];
    if (visited.has(current.key)) continue;
    if (current.x === goal.x && current.z === goal.z) {
      end = current;
      break;
    }
    visited.add(current.key);
    for (const [dx, dz] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ]) {
      const x = current.x + dx;
      const z = current.z + dz;
      if (x < 0 || x >= columns || z < 0 || z >= rows) continue;
      const nextKey = key(x, z);
      if (
        visited.has(nextKey) ||
        !segmentClear(world(current.x, current.z), world(x, z), blockers)
      )
        continue;
      const cost = current.g + Math.hypot(dx, dz);
      if (cost >= (costs.get(nextKey) ?? Infinity)) continue;
      costs.set(nextKey, cost);
      parents.set(nextKey, current);
      open.push({
        x,
        z,
        key: nextKey,
        g: cost,
        f: cost + Math.hypot(x - goal.x, z - goal.z),
      });
    }
  }
  if (!end) return null;
  const path = [[...to]];
  for (let current = end; current; current = parents.get(current.key))
    path.unshift(world(current.x, current.z));
  const simplified = [];
  let anchor = from;
  for (let index = 0; index < path.length;) {
    let furthest = index;
    for (let candidate = index + 1; candidate < path.length; candidate++) {
      if (!segmentClear(anchor, path[candidate], blockers)) break;
      furthest = candidate;
    }
    simplified.push(path[furthest]);
    anchor = path[furthest];
    index = furthest + 1;
  }
  return simplified;
}
