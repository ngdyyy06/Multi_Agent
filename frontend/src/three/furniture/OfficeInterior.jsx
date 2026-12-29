import { Text } from "@react-three/drei";
import {
  Shape as LeafShape,
  ShapeGeometry,
  ExtrudeGeometry,
  Path,
  DoubleSide,
  MeshStandardMaterial,
} from "three";
import interFont from "@fontsource/inter/files/inter-latin-500-normal.woff?url";
import { Shape } from "./Primitives";
import Desk from "./Desk";
import OfficeFloor from "./OfficeFloor";
import {
  stations,
  plants,
  decorObstacles,
  loungeCenter,
} from "../../features/office/layout";

const leafOutline = new LeafShape();
leafOutline.moveTo(0, 0);
leafOutline.bezierCurveTo(-0.28, 0.13, -0.31, 0.42, 0, 0.72);
leafOutline.bezierCurveTo(0.31, 0.42, 0.28, 0.13, 0, 0);
for (const side of [-1, 1])
  for (const y of [0.28, 0.43]) {
    const hole = new Path();
    hole.absellipse(side * 0.09, y, 0.022, 0.058, 0, Math.PI * 2);
    leafOutline.holes.push(hole);
  }
const leafGeometry = new ShapeGeometry(leafOutline, 8);
const leafMaterials = ["#397D48", "#50995A"].map(
  (color) =>
    new MeshStandardMaterial({ color, roughness: 0.9, side: DoubleSide }),
);
function Plant({ position, scale = 1 }) {
  return (
    <group position={position} scale={scale}>
      <Shape
        type="cylinder"
        position={[0, 0.24, 0]}
        scale={[0.23, 0.46, 0.23]}
        color="#fffdf5"
      />
      <Shape
        type="cylinder"
        position={[0, 0.473, 0]}
        scale={[0.19, 0.012, 0.19]}
        color="#66513a"
      />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <group key={i} rotation={[0, i * 2.4, 0]}>
          <Shape
            type="cylinder"
            position={[0.08, 0.65 + i * 0.035, 0]}
            rotation={[0, 0, -0.2]}
            scale={[0.009, 0.47 + i * 0.04, 0.009]}
            color="#5a7e42"
          />
          <mesh
            geometry={leafGeometry}
            material={leafMaterials[i % 2]}
            position={[0.12, 0.63 + i * 0.06, 0]}
            rotation={[0.22, 0, -0.6]}
            scale={[0.8, 0.85, 0.8]}
            castShadow
            dispose={null}
          />
        </group>
      ))}
    </group>
  );
}
function Artwork({ z }) {
  return (
    <group position={[-8.18, 2.05, z]} rotation={[0, Math.PI / 2, 0]}>
      <Shape scale={[0.95, 1.25, 0.045]} color="#d6bd92" />
      <Shape
        position={[0, 0, 0.03]}
        scale={[0.84, 1.14, 0.02]}
        color="#fffaf0"
      />
      <Shape
        type="sphere"
        position={[-0.13, 0.2, 0.05]}
        scale={[0.22, 0.22, 0.012]}
        color="#e5bd63"
      />
      <Shape
        type="softBox"
        position={[0.1, -0.23, 0.05]}
        scale={[0.38, 0.38, 0.015]}
        color="#89bac8"
      />
    </group>
  );
}
function Walls() {
  return (
    <group name="office-walls">
      <Shape
        position={[-8.3, 1.66, 0]}
        scale={[0.18, 3.4, 12.6]}
        color="#f9fafb"
        receiveShadow
      />
      <Shape
        position={[-8.18, 1.83, -1.5]}
        scale={[0.035, 2.8, 5.3]}
        color="#99dfcb"
      />
      <Text
        font={interFont}
        position={[-8.145, 2.25, -1.5]}
        rotation={[0, Math.PI / 2, 0]}
        fontSize={0.45}
        color="#ffffff"
        anchorX="center"
      >
        Duy Nguyen
      </Text>
      <Text
        font={interFont}
        position={[-8.14, 1.83, -1.5]}
        rotation={[0, Math.PI / 2, 0]}
        fontSize={0.15}
        letterSpacing={0.1}
        color="#ffffff"
        anchorX="center"
      >
        AGENT OFFICE
      </Text>
      <Artwork z={4.1} />
      <Artwork z={-5.25} />
      <Shape
        position={[0, 0.35, -6.3]}
        scale={[16.6, 0.7, 0.18]}
        color="#f9fafb"
      />
      <Shape
        position={[0, 3.25, -6.3]}
        scale={[16.6, 0.28, 0.18]}
        color="#f9fafb"
      />
      <Shape
        position={[-7.9, 1.7, -6.3]}
        scale={[0.8, 3.4, 0.18]}
        color="#f9fafb"
      />
      <Shape
        position={[6.5, 1.7, -6.3]}
        scale={[3.6, 3.4, 0.18]}
        color="#f9fafb"
      />
      <Shape
        position={[-1.4, 1.85, -6.45]}
        scale={[12, 2.4, 0.04]}
        color="#e6f2f8"
      />
      {[-7.35, -4.95, -2.55, -0.15, 2.25, 4.65].map((x) => (
        <Shape
          key={x}
          position={[x, 1.86, -6.19]}
          scale={[0.085, 2.5, 0.11]}
          color="#ffffff"
        />
      ))}
      {[0.68, 1.85, 3.05].map((y) => (
        <Shape
          key={y}
          position={[-1.35, y, -6.17]}
          scale={[12.1, 0.075, 0.13]}
          color="#ffffff"
        />
      ))}
      <Shape
        position={[-1.35, 0.69, -6.08]}
        scale={[12.1, 0.075, 0.38]}
        color="#ffffff"
      />
      <group position={[6.35, 1.95, -6.13]}>
        <Shape scale={[2.65, 1.65, 0.055]} color="#c7d6d8" />
        <Shape
          position={[0, 0, 0.036]}
          scale={[2.5, 1.5, 0.025]}
          color="#eff7f5"
        />
        {[0, 1, 2].flatMap((row) =>
          [0, 1, 2, 3].map((col) => (
            <Shape
              key={`${row}-${col}`}
              position={[-0.87 + col * 0.57, 0.4 - row * 0.4, 0.06]}
              rotation={[0, 0, col % 2 ? 0.05 : -0.04]}
              scale={[0.3, 0.28, 0.015]}
              color={
                ["#f9dc7d", "#f7afba", "#a3dfd3", "#9bcde4"][(row + col) % 4]
              }
            />
          )),
        )}
      </group>
    </group>
  );
}
function Cabinet() {
  const c = decorObstacles.find((d) => d.id === "cabinet");
  return (
    <>
      <group position={[c.x, 0, c.z]}>
        <Shape
          position={[0, 0.53, 0]}
          scale={[c.width, 1.04, c.depth]}
          color="#fffefa"
        />
        {[-0.78, 0, 0.78].map((x) => (
          <group key={x}>
            <Shape
              position={[x, 0.52, 0.285]}
              scale={[0.72, 0.9, 0.025]}
              color="#f5f6f2"
            />
            <Shape
              position={[x + 0.2, 0.55, 0.308]}
              scale={[0.025, 0.15, 0.025]}
              color="#b2b9b6"
            />
          </group>
        ))}
        <Plant position={[-0.8, 1.07, 0]} scale={0.4} />
        {[0, 1, 2, 3].map((i) => (
          <Shape
            key={i}
            position={[0.15 + i * 0.16, 1.26, 0]}
            scale={[0.11, 0.38 - i * 0.025, 0.28]}
            color={["#88b8c8", "#e8c35e", "#bdd3b6", "#f5ded4"][i]}
          />
        ))}
      </group>
      <group position={[-7.4, 0, 3]}>
        <Shape
          position={[0, 0.46, 0]}
          scale={[0.55, 0.85, 1.1]}
          color="#ffffff"
        />
        <Shape
          position={[0.3, 0.46, 0]}
          scale={[0.025, 0.66, 0.84]}
          color="#dfd8c6"
        />
        <Plant position={[0, 0.9, -0.25]} scale={0.4} />
      </group>
    </>
  );
}
const shellOutline = new LeafShape();
const arc = [];
for (let i = 0; i <= 40; i++) {
  const a = -Math.PI * 0.63 + (i / 40) * Math.PI * 1.26;
  arc.push([Math.sin(a) * 0.48, Math.cos(a) * 0.4]);
}
for (let i = 40; i >= 0; i--) {
  const a = -Math.PI * 0.63 + (i / 40) * Math.PI * 1.26;
  arc.push([Math.sin(a) * 0.32, Math.cos(a) * 0.24]);
}
shellOutline.moveTo(...arc[0]);
arc.slice(1).forEach((p) => shellOutline.lineTo(...p));
shellOutline.closePath();
const loungeShell = new ExtrudeGeometry(shellOutline, {
  depth: 0.38,
  bevelEnabled: true,
  bevelSize: 0.055,
  bevelThickness: 0.055,
  bevelSegments: 4,
  steps: 1,
});
loungeShell.rotateX(Math.PI / 2);
const loungeFabric = new MeshStandardMaterial({
  color: "#94BFD8",
  roughness: 0.88,
});
function Armchair({ position, rotation = 0 }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <Shape
        type="cylinder"
        position={[0, 0.34, 0]}
        scale={[0.44, 0.17, 0.43]}
        color="#A6CDE2"
        castShadow
      />
      <Shape
        type="sphere"
        position={[0, 0.43, -0.02]}
        scale={[0.44, 0.11, 0.43]}
        color="#A6CDE2"
      />
      <mesh
        geometry={loungeShell}
        material={loungeFabric}
        position={[0, 0.89, 0]}
        castShadow
        receiveShadow
        dispose={null}
      />
      {[-1, 1].flatMap((x) =>
        [-1, 1].map((z) => (
          <Shape
            key={`${x}:${z}`}
            type="cylinder"
            position={[x * 0.29, 0.12, z * 0.26]}
            rotation={[z * 0.12, 0, -x * 0.12]}
            scale={[0.035, 0.24, 0.035]}
            color="#D6B98C"
          />
        )),
      )}
      <Shape
        type="softBox"
        position={[0, 0.66, 0.19]}
        rotation={[-0.25, 0, 0.12]}
        scale={[0.41, 0.37, 0.14]}
        color="#FBF3D5"
      />
    </group>
  );
}
function Lounge() {
  return (
    <group name="lounge">
      <Shape
        type="cylinder"
        position={[loungeCenter[0], 0.013, loungeCenter[1]]}
        scale={[2.05, 0.02, 2.05]}
        color="#C4DDF0"
        receiveShadow
      />
      <Armchair position={[6.95, 0, -0.5]} rotation={2.25} />
      {[
        ["ottoman-left", "#F6D75C"],
        ["ottoman-front", "#F8DF72"],
      ].map(([id, color]) => {
        const item = decorObstacles.find((d) => d.id === id);
        return (
          <group key={id} position={[item.x, 0, item.z]}>
            <Shape
              type="cylinder"
              position={[0, 0.21, 0]}
              scale={[0.36, 0.34, 0.36]}
              color={color}
              castShadow
            />
            <Shape
              type="sphere"
              position={[0, 0.39, 0]}
              scale={[0.36, 0.07, 0.36]}
              color={color}
            />
            <Shape
              type="sphere"
              position={[0, 0.055, 0]}
              scale={[0.355, 0.055, 0.355]}
              color={color}
            />
            <Shape
              type="ring"
              position={[0, 0.2, 0]}
              rotation={[Math.PI / 2, 0, 0]}
              scale={[0.36, 0.36, 0.015]}
              color="#DCC66E"
            />
          </group>
        );
      })}
      <group position={[loungeCenter[0], 0, loungeCenter[1]]}>
        <Shape
          type="cylinder"
          position={[0, 0.416, 0]}
          scale={[0.505, 0.022, 0.505]}
          color="#D6B98C"
        />
        <Shape
          type="cylinder"
          position={[0, 0.45, 0]}
          scale={[0.5, 0.06, 0.5]}
          color="#FFFDF8"
          castShadow
        />
        {[0, 1, 2].map((i) => (
          <group key={i} rotation={[0, (i * Math.PI * 2) / 3, 0]}>
            <Shape
              position={[0.28, 0.22, 0]}
              rotation={[0, 0, -0.1]}
              scale={[0.05, 0.43, 0.05]}
              color="#D6B98C"
            />
          </group>
        ))}
        <Shape
          position={[-0.1, 0.5, -0.12]}
          scale={[0.28, 0.035, 0.32]}
          color="#b1cbd6"
        />
        <Shape
          type="cylinder"
          position={[0.15, 0.55, 0.1]}
          scale={[0.06, 0.14, 0.06]}
          color="#fffdf7"
        />
      </group>
    </group>
  );
}
export default function OfficeInterior() {
  return (
    <group name="reference-office">
      <OfficeFloor />
      <Walls />
      <Cabinet />
      {stations.map((desk) => (
        <Desk key={desk.id} desk={desk} />
      ))}
      <Lounge />
      {plants.map((plant) => (
        <Plant
          key={plant.id}
          position={[plant.x, 0, plant.z]}
          scale={plant.scale}
        />
      ))}
    </group>
  );
}
