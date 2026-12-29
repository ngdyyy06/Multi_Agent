import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { rolePalette } from "../../features/office/palette";
import { Shape } from "./Primitives";
import { officeSimulation } from "../../stores/officeStore";

function Monitor({ x = 0, angle = 0 }) {
  return (
    <group position={[x, 0.83, -0.22]} rotation={[0, angle, 0]}>
      <Shape
        position={[0, 0.025, 0]}
        scale={[0.34, 0.035, 0.2]}
        color="#9a9b98"
      />
      <Shape
        position={[0, 0.16, -0.04]}
        scale={[0.055, 0.28, 0.055]}
        color="#777b7c"
      />
      <Shape
        position={[0, 0.4, -0.02]}
        scale={[0.76, 0.47, 0.045]}
        color="#d9e0e3"
      />
      <Shape
        position={[0, 0.4, 0.006]}
        scale={[0.707, 0.412, 0.008]}
        color="#eff6ff"
        roughness={0.4}
      />
      <Shape
        position={[-0.244, 0.4, 0.012]}
        scale={[0.17, 0.412, 0.005]}
        color="#bfdbfe"
      />
      {[0, 1, 2, 3].map((line) => (
        <Shape
          key={line}
          position={[0.05 - (line % 2) * 0.025, 0.51 - line * 0.073, 0.015]}
          scale={[0.31 + (line % 2) * 0.05, 0.012, 0.004]}
          color={line % 2 ? "#ffffff" : "#60a5fa"}
        />
      ))}
    </group>
  );
}

export function Chair({ desk }) {
  const ref = useRef();
  useFrame(() => {
    const agent = officeSimulation.agents.find(
      (item) => item.id === desk.agentId,
    );
    if (ref.current && agent) {
      ref.current.position.x = desk.seat[0] + desk.back[0] * agent.chairOffset;
      ref.current.position.z = desk.seat[1] + desk.back[1] * agent.chairOffset;
    }
  });
  return (
    <group
      ref={ref}
      position={[desk.seat[0], 0, desk.seat[1]]}
      rotation={[0, desk.rotation, 0]}
    >
      <Shape
        type="cylinder"
        position={[0, 0.17, 0]}
        scale={[0.036, 0.3, 0.036]}
        color="#888b8a"
        metalness={0.5}
      />
      <Shape
        position={[0, 0.465, 0]}
        scale={[0.56, 0.12, 0.52]}
        color={
          desk.executive
            ? "#334155"
            : rolePalette[desk.agentId]?.chair || desk.chairColor
        }
      />
      <Shape
        position={[0, 0.81, 0.23]}
        scale={[0.53, 0.62, 0.095]}
        color={
          desk.executive
            ? "#334155"
            : rolePalette[desk.agentId]?.chair || desk.chairColor
        }
      />
      {[-1, 1].map((side) => (
        <group key={side}>
          <Shape
            position={[side * 0.3, 0.59, 0.08]}
            scale={[0.035, 0.28, 0.035]}
            color="#828887"
          />
          <Shape
            position={[side * 0.3, 0.71, 0.02]}
            scale={[0.07, 0.045, 0.38]}
            color="#737b79"
          />
        </group>
      ))}
      {[0, 1, 2, 3, 4].map((leg) => (
        <group key={leg} rotation={[0, (leg * Math.PI * 2) / 5, 0]}>
          <Shape
            position={[0, 0.085, 0.17]}
            scale={[0.045, 0.035, 0.38]}
            color="#898f8d"
          />
          <Shape
            type="sphere"
            position={[0, 0.055, 0.34]}
            scale={[0.053, 0.053, 0.033]}
            color="#515754"
          />
        </group>
      ))}
    </group>
  );
}

export default function Desk({ desk }) {
  const width = desk.executive ? 2.6 : 2.22;
  return (
    <>
      <group
        name={`station-${desk.id}`}
        position={[desk.x, 0, desk.z]}
        rotation={[0, desk.rotation, 0]}
      >
        <Shape
          receiveShadow
          castShadow
          position={[0, 0.8, 0]}
          scale={[width, 0.09, 1.08]}
          color="#fffef9"
          roughness={0.47}
        />
        {[-1, 1].flatMap((side) =>
          [-1, 1].map((end) => (
            <Shape
              key={`${side}:${end}`}
              position={[side * (width / 2 - 0.13), 0.4, end * 0.4]}
              scale={[0.055, 0.76, 0.055]}
              color="#e5e7eb"
              castShadow
            />
          )),
        )}
        <Shape
          position={[0, 0.7, 0]}
          scale={[width - 0.2, 0.045, 0.055]}
          color="#d8dddF"
        />
        {desk.executive && (
          <Shape
            position={[0.9, 0.38, 0]}
            scale={[0.45, 0.7, 0.8]}
            color="#f6f7f4"
          />
        )}
        <group>
          <Monitor x={desk.executive ? -0.25 : 0} />
          <Shape
            position={[-0.09, 0.86, 0.29]}
            scale={[0.55, 0.026, 0.21]}
            color="#d3d9dc"
          />
          <Shape
            position={[0.4, 0.862, 0.3]}
            scale={[0.11, 0.035, 0.16]}
            color="#8b8f88"
          />
          <Shape
            position={[-0.84, 0.88, 0.16]}
            scale={[0.24, 0.045, 0.32]}
            color="#d8e8df"
          />
          <Shape
            type="cylinder"
            position={[0.88, 0.93, -0.1]}
            scale={[0.073, 0.18, 0.073]}
            color="#f1f0e8"
          />
        </group>
      </group>
      <Chair desk={desk} />
    </>
  );
}
