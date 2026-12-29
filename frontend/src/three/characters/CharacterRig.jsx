import { Assembly, curve, panel, Part } from "./CharacterGeometry";

const shape = (type, color, position, scale, rotation) => ({
  type,
  color,
  position,
  scale,
  rotation,
});
const stroke = (color, points, radius = 0.007) => ({
  color,
  geometry: curve(points, radius),
});

function headParts(p) {
  const parts = [shape("face", p.skin), shape("hair", p.hair)];
  // Sculpted fringe and swept locks, with subtle strand ridges following the volume.
  for (let i = 0; i < 4; i++) {
    const x = -0.15 + i * 0.075;
    parts.push(
      shape(
        "sphere",
        p.hair,
        [x, 0.205 + i * 0.008, -0.1 - i * 0.012],
        [0.105, 0.05, 0.12],
        [0.1, 0, p.female ? -0.65 : -0.3],
      ),
    );
    parts.push(
      stroke(
        p.hairLight,
        [
          [x - 0.035, 0.205, -0.175],
          [x - 0.02, 0.265, -0.145],
          [x + 0.04, 0.292, -0.07],
          [x + 0.07, 0.26, 0.035],
        ],
        0.0035,
      ),
    );
  }
  if (p.hairStyle === "textured") {
    for (let i = 0; i < 3; i++)
      parts.push(
        shape(
          "sphere",
          p.hair,
          [-0.12 + i * 0.1, 0.255 + i * 0.01, -0.07],
          [0.105, 0.06, 0.13],
          [-0.2, 0, -0.4],
        ),
      );
  }
  if (p.hairStyle === "bob" || p.hairStyle === "wavy") {
    parts.push(shape("sphere", p.hair, [0, -0.07, 0.14], [0.245, 0.28, 0.13]));
    for (const side of [-1, 1])
      for (let i = 0; i < 3; i++) {
        parts.push(
          shape(
            "sphere",
            p.hair,
            [
              side * (0.205 + (i % 2) * 0.018),
              0.04 - i * 0.1,
              0.03 + (i % 2) * 0.025,
            ],
            [0.074, 0.14, 0.12],
            [0, 0, side * (i % 2 ? -0.15 : 0.1)],
          ),
        );
        parts.push(
          stroke(
            p.hairLight,
            [
              [side * 0.22, 0.17, -0.055],
              [side * 0.265, 0.02, -0.045],
              [side * 0.25, -0.14, -0.025],
              [side * 0.22, -0.25, 0.04],
            ],
            0.003,
          ),
        );
      }
  }
  if (p.hairStyle === "ponytail") {
    parts.push(shape("sphere", p.hair, [0, 0.045, 0.275], [0.13, 0.15, 0.12]));
    parts.push(
      shape("sphere", p.hair, [0, -0.15, 0.3], [0.1, 0.22, 0.1], [0.25, 0, 0]),
    );
    parts.push(
      shape(
        "ring",
        "#315FA7",
        [0, 0.01, 0.285],
        [0.1, 0.1, 0.1],
        [Math.PI / 2, 0, 0],
      ),
    );
  }
  parts.push(shape("sphere", p.skin, [0, -0.035, -0.23], [0.034, 0.045, 0.04]));
  parts.push(
    shape("sphere", p.skin, [0, -0.055, -0.248], [0.042, 0.023, 0.024]),
  );
  for (const side of [-1, 1]) {
    parts.push(
      shape(
        "sphere",
        p.skin,
        [side * 0.249, -0.025, 0.015],
        [0.037, 0.065, 0.035],
      ),
    );
    parts.push(
      shape(
        "sphere",
        p.blush,
        [side * 0.264, -0.025, -0.005],
        [0.012, 0.033, 0.018],
      ),
    );
    parts.push(
      shape(
        "sphere",
        "#F7F2E8",
        [side * 0.099, 0.035, -0.202],
        [0.063, 0.034, 0.026],
      ),
    );
    parts.push(
      shape(
        "sphere",
        "#624532",
        [side * 0.099, 0.032, -0.226],
        [0.025, 0.026, 0.01],
      ),
    );
    parts.push(
      shape(
        "sphere",
        "#202322",
        [side * 0.099, 0.034, -0.235],
        [0.016, 0.023, 0.006],
      ),
    );
    parts.push(
      shape(
        "sphere",
        "#FFFFFF",
        [side * 0.099 - 0.008, 0.046, -0.24],
        [0.008, 0.009, 0.004],
      ),
    );
    parts.push(
      shape(
        "sphere",
        "#EEE6D9",
        [side * 0.099 + 0.008, 0.022, -0.241],
        [0.0035, 0.0035, 0.002],
      ),
    );
    parts.push(
      stroke(
        p.hair,
        [
          [side * 0.041, 0.105, -0.199],
          [side * 0.098, 0.124, -0.208],
          [side * 0.15, 0.105, -0.182],
        ],
        p.female ? 0.008 : 0.011,
      ),
    );
    parts.push(
      stroke(
        "#71533F",
        [
          [side * 0.045, 0.045, -0.221],
          [side * 0.1, 0.071, -0.221],
          [side * 0.151, 0.046, -0.199],
        ],
        0.004,
      ),
    );
    if (p.female)
      parts.push(
        shape(
          "sphere",
          "#C1A367",
          [side * 0.253, -0.075, -0.012],
          [0.012, 0.018, 0.012],
        ),
      );
    if (p.glasses) {
      parts.push(
        shape(
          "ring",
          "#5A5347",
          [side * 0.102, 0.032, -0.25],
          [0.086, 0.068, 0.09],
        ),
      );
      parts.push(
        stroke(
          "#5A5347",
          [
            [side * 0.187, 0.045, -0.245],
            [side * 0.232, 0.04, -0.13],
            [side * 0.25, 0.002, 0.005],
          ],
          0.006,
        ),
      );
    }
  }
  if (p.glasses)
    parts.push(
      stroke(
        "#5A5347",
        [
          [-0.019, 0.035, -0.256],
          [0, 0.046, -0.263],
          [0.019, 0.035, -0.256],
        ],
        0.006,
      ),
    );
  parts.push(
    stroke(
      "#885640",
      [
        [-0.058, -0.116, -0.208],
        [0, -0.135, -0.215],
        [0.058, -0.116, -0.208],
      ],
      0.006,
    ),
  );
  parts.push(
    shape("sphere", p.skin, [0, -0.17, -0.165], [0.052, 0.021, 0.023]),
  );
  return parts;
}

export function Head({ appearance: p, joints }) {
  return (
    <group
      name="head"
      position={[0, 0.875, 0]}
      ref={(node) => {
        joints.current.head = node;
      }}
    >
      <Assembly cacheKey={`head-${p.id}`} parts={headParts(p)} />
    </group>
  );
}

function outfitParts(p) {
  const parts = [
    shape(p.female ? "femaleTorso" : "maleTorso", p.shirt),
    shape("capsule", p.skin, [0, 0.61, 0], [0.13, 0.085, 0.13]),
    shape("softBox", "#6F5844", [0, 0.025, -0.115], [0.33, 0.027, 0.025]),
    shape("softBox", "#BCA780", [0, 0.025, -0.135], [0.05, 0.035, 0.014]),
  ];
  const collarColor = p.executive ? "#F7F5EF" : p.cuffs;
  if (p.executive || p.overshirt) {
    const insert = p.executive
      ? [
          [-0.055, 0.545],
          [0.055, 0.545],
          [0.065, 0.4],
          [0, 0.29],
          [-0.065, 0.4],
        ]
      : [
          [-0.045, 0.54],
          [0.045, 0.54],
          [0.045, 0.46],
          [0, 0.41],
          [-0.045, 0.46],
        ];
    parts.push({
      geometry: panel(insert),
      color: "#F6F3E9",
      position: [0, 0, -0.16],
    });
    if (p.executive) {
      for (const side of [-1, 1]) {
        parts.push({
          geometry: panel(
            [
              [-0.055, 0.55],
              [-0.155, 0.49],
              [-0.105, 0.39],
              [-0.055, 0.29],
              [-0.015, 0.34],
            ].map(([x, y]) => [side * x, y]),
          ),
          color: "#384657",
          position: [0, 0, -0.174],
        });
      }
      parts.push({
        geometry: panel([
          [-0.012, 0.51],
          [0.012, 0.51],
          [0.025, 0.34],
          [0, 0.305],
          [-0.025, 0.34],
        ]),
        color: "#3B628F",
        position: [0, 0, -0.181],
      });
      parts.push(
        shape("sphere", "#3B628F", [0, 0.525, -0.14], [0.022, 0.023, 0.016]),
      );
      parts.push(
        shape(
          "softBox",
          "#EEF0E8",
          [-0.135, 0.4, -0.135],
          [0.065, 0.027, 0.014],
          [0, 0, 0.06],
        ),
      );
    }
  }
  for (const side of [-1, 1]) {
    parts.push(
      shape(
        "softBox",
        collarColor,
        [side * 0.047, 0.535, -0.078],
        [0.073, 0.09, 0.023],
        [0.1, 0, side * -0.55],
      ),
    );
    parts.push(
      stroke(
        p.seam,
        [
          [side * 0.14, 0.08, -0.105],
          [side * 0.145, 0.21, -0.113],
          [side * 0.15, 0.34, -0.125],
        ],
        0.002,
      ),
    );
    if (p.overshirt) {
      parts.push(
        shape(
          "softBox",
          p.cuffs,
          [side * 0.115, 0.395, -0.145],
          [0.09, 0.09, 0.018],
        ),
      );
      parts.push(
        shape(
          "softBox",
          p.shirt,
          [side * 0.115, 0.425, -0.153],
          [0.094, 0.025, 0.01],
        ),
      );
    }
  }
  for (const y of p.executive ? [0.16, 0.23] : [0.13, 0.23, 0.33, 0.43])
    parts.push(
      shape(
        "sphere",
        p.executive ? "#B9B7AF" : "#E8DDC8",
        [0, y, -0.139],
        [0.008, 0.008, 0.005],
      ),
    );
  return parts;
}
export function Outfit({ appearance: p }) {
  return <Assembly cacheKey={`outfit-${p.id}`} parts={outfitParts(p)} />;
}

function handParts(p, side) {
  const parts = [shape("sphere", p.skin, [0, -0.012, 0], [0.05, 0.066, 0.031])];
  for (let i = 0; i < 4; i++)
    parts.push(
      shape(
        "capsule",
        p.skin,
        [-0.032 + i * 0.021, -0.077 + (i === 0 || i === 3 ? 0.008 : 0), -0.006],
        [0.015, 0.032, 0.02],
        [0.12, 0, 0],
      ),
    );
  const sign = side === "left" ? -1 : 1;
  parts.push(
    shape(
      "capsule",
      p.skin,
      [sign * 0.044, -0.025, -0.012],
      [0.023, 0.035, 0.026],
      [0.2, 0, sign * 0.55],
    ),
  );
  return parts;
}
export function Arm({ side, appearance: p, joints }) {
  const x = side === "left" ? 0.25 : -0.25;
  return (
    <group
      name={`${side}Arm`}
      position={[x, 0.46, 0]}
      ref={(node) => {
        joints.current[`${side}Arm`] = node;
      }}
    >
      <Part type="upperArm" color={p.shirt} castShadow />
      <group
        name={`${side}Elbow`}
        position={[0, -0.29, 0]}
        ref={(node) => {
          joints.current[`${side}Elbow`] = node;
        }}
      >
        <Part type="forearm" color={p.shirt} castShadow />
        <Part
          position={[0, -0.222, 0]}
          scale={[0.119, 0.048, 0.123]}
          color={p.cuffs}
        />
        <Part
          type="sphere"
          position={[0.042, -0.22, -0.059]}
          scale={[0.008, 0.008, 0.005]}
          color="#E9DFC9"
        />
        {p.watch && side === "left" && (
          <>
            <Part
              position={[0, -0.265, 0]}
              scale={[0.105, 0.027, 0.096]}
              color="#343B42"
            />
            <Part
              position={[0, -0.265, -0.053]}
              scale={[0.055, 0.039, 0.016]}
              color="#293D4F"
              roughness={0.35}
              metalness={0.2}
            />
          </>
        )}
        <group position={[0, -0.294, 0]}>
          <Assembly
            cacheKey={`hand-${p.id}-${side}`}
            parts={handParts(p, side)}
          />
        </group>
      </group>
    </group>
  );
}

export function Leg({ side, appearance: p, joints }) {
  const x = side === "left" ? 0.108 : -0.108;
  return (
    <group
      name={`${side}Thigh`}
      position={[x, 0, 0]}
      ref={(node) => {
        joints.current[`${side}Thigh`] = node;
      }}
    >
      <Part type="thigh" color={p.trousers} castShadow />
      <group
        name={`${side}Knee`}
        position={[0, -0.42, 0]}
        ref={(node) => {
          joints.current[`${side}Knee`] = node;
        }}
      >
        <Part type="shin" color={p.trousers} castShadow />
        <Part
          position={[0, -0.36, 0]}
          scale={[0.142, 0.035, 0.149]}
          color={p.trousers}
        />
        <group
          name={`${side}Foot`}
          position={[0, -0.41, 0]}
          ref={(node) => {
            joints.current[`${side}Foot`] = node;
          }}
        >
          <Part
            position={[0, -0.025, -0.07]}
            scale={[0.168, 0.105, 0.29]}
            color={p.shoes}
            roughness={p.executive ? 0.45 : 0.85}
            castShadow
          />
          <Part
            position={[0, -0.065, -0.075]}
            scale={[0.173, 0.025, 0.3]}
            color={p.sole}
          />
          <Part
            position={[0, 0.015, -0.11]}
            scale={[0.106, 0.038, 0.11]}
            color={p.shoes}
          />
          {(!p.female || p.id === "frontend") &&
            [-0.095, -0.12, -0.145].map((z) => (
              <Part
                key={z}
                position={[0, 0.039, z]}
                scale={[0.075, 0.006, 0.009]}
                color={p.executive ? "#48392F" : "#D3CEC2"}
              />
            ))}
        </group>
      </group>
    </group>
  );
}
