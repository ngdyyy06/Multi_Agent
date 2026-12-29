import { agents } from "../departments/data";

// The same station/decor data drives rendering and collision. Three facing desk
// islands match the reference composition; the five spare stations stay empty.
const placements = [
  {
    agentId: "ceo",
    x: -5.9,
    z: -2.0,
    rotation: -Math.PI / 2,
    executive: true,
    side: 1,
    cluster: "executive",
  },
  ...[
    ["coordination", 1.15, -3.95, -Math.PI / 2, -1, "tech-lead"],
    ["coordination", 1.15, -1.65, -Math.PI / 2, 1, null],
    ["coordination", 2.25, -3.95, Math.PI / 2, -1, "qa"],
    ["coordination", 2.25, -1.65, Math.PI / 2, 1, "code-review"],
    ["development", -4.65, 1.25, -Math.PI / 2, -1, "frontend"],
    ["development", -4.65, 3.55, -Math.PI / 2, 1, null],
    ["development", -3.55, 1.25, Math.PI / 2, -1, "backend"],
    ["development", -3.55, 3.55, Math.PI / 2, 1, null],
    ["operations", 0.55, 1.85, -Math.PI / 2, -1, "devops"],
    ["operations", 0.55, 4.15, -Math.PI / 2, 1, null],
    ["operations", 1.65, 1.85, Math.PI / 2, -1, null],
    ["operations", 1.65, 4.15, Math.PI / 2, 1, "database"],
  ].map(([cluster, x, z, rotation, side, agentId]) => ({
    cluster,
    x,
    z,
    rotation,
    side,
    agentId,
  })),
];
export const stations = placements.map((placement, index) => {
  const agent = agents.find((item) => item.id === placement.agentId);
  const cos = Math.cos(placement.rotation),
    sin = Math.sin(placement.rotation);
  const local = (x, z) => [
    placement.x + x * cos + z * sin,
    placement.z - x * sin + z * cos,
  ];
  const sign = placement.rotation === 0 ? 1 : -1;
  const localSide = placement.executive
    ? 1
    : placement.rotation === -Math.PI / 2 || placement.rotation === 0
      ? placement.side
      : -placement.side;
  const width = placement.executive ? 2.6 : 2.22;
  return {
    ...placement,
    id: agent?.desk || `SPARE-${index}`,
    name: agent?.name || "",
    seat: local(0, 1.02),
    stand: local(0, 0.86),
    exit: local(localSide * (placement.executive ? 1.8 : 1.5), 0.86),
    visit: placement.executive ? local(0, -1.1) : local(localSide * 1.5, 0.3),
    back: [sin, cos],
    sign,
    footprint: {
      width: Math.abs(width * cos) + Math.abs(1.08 * sin),
      depth: Math.abs(width * sin) + Math.abs(1.08 * cos),
    },
    chairFootprint: {
      width: Math.abs(0.62 * cos) + Math.abs(0.7 * sin),
      depth: Math.abs(0.62 * sin) + Math.abs(0.7 * cos),
    },
    chairCenter: local(0, 1.22),
    chairColor: ["#3B82F6", "#FACC15", "#14B8A6", "#FB7185"][index % 4],
  };
});
// Keep the stable definition order used by animation and per-role destinations.
export const desks = agents.map((agent) =>
  stations.find((station) => station.agentId === agent.id),
);
export const loungeCenter = [5.85, 0.35];
export const meetingSlots = [
  [4.3, -3.2],
  [5.4, -3.2],
  [6.5, -3.2],
  [7.6, -3.2],
  [4.1, 2.65],
  [5.3, 2.9],
  [6.5, 2.9],
  [7.6, 2.9],
];
export const restSlots = [
  ...meetingSlots.slice(3),
  ...meetingSlots.slice(0, 3),
];
export const officeBounds = { minX: -7.85, maxX: 7.85, minZ: -5.9, maxZ: 5.9 };
export const plants = [
  { id: "plant-corner", x: -7.35, z: -5.4, scale: 1.5 },
  { id: "plant-cabinet", x: -3.8, z: -5.5, scale: 1.25 },
  { id: "plant-entry", x: -7.3, z: 4.6, scale: 1.3 },
  { id: "plant-board", x: 7.15, z: -4.8, scale: 1.25 },
];
export const decorObstacles = [
  { id: "cabinet", x: -5.65, z: -5.5, width: 2.45, depth: 0.55 },
  { id: "side-shelf", x: -7.4, z: 3.0, width: 0.55, depth: 1.1 },
  { id: "coffee-table", x: 5.85, z: 0.35, width: 1.04, depth: 1.04 },
  { id: "lounge-chair", x: 6.95, z: -0.5, width: 1.15, depth: 1.15 },
  { id: "ottoman-left", x: 4.75, z: 0.25, width: 0.75, depth: 0.75 },
  { id: "ottoman-front", x: 5.65, z: 1.48, width: 0.75, depth: 0.75 },
  ...plants.map((plant) => ({
    ...plant,
    width: plant.scale * 0.48,
    depth: plant.scale * 0.48,
  })),
];
export const obstacles = [
  ...stations.flatMap((desk) => [
    {
      id: desk.id,
      x: desk.x,
      z: desk.z,
      ...desk.footprint,
    },
    {
      id: `chair-${desk.agentId || desk.id}`,
      x: desk.chairCenter[0],
      z: desk.chairCenter[1],
      ...desk.chairFootprint,
    },
  ]),
  ...decorObstacles,
];

export const animationLabels = {
  idle: "Chờ",
  walking: "Di chuyển",
  sitting: "Ngồi",
  standingUp: "Đứng dậy",
  sittingDown: "Ngồi xuống",
  typing: "Làm việc",
  reading: "Đọc tài liệu",
  thinking: "Phân tích",
  talking: "Trao đổi",
  listening: "Lắng nghe",
  reviewing: "Rà soát",
  reporting: "Báo cáo",
  resting: "Nghỉ ngắn",
};
