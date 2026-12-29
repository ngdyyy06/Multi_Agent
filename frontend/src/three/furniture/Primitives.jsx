import {
  CapsuleGeometry,
  CylinderGeometry,
  MeshStandardMaterial,
  SphereGeometry,
  TorusGeometry,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const geometry = {
  box: new RoundedBoxGeometry(1, 1, 1, 2, 0.035),
  softBox: new RoundedBoxGeometry(1, 1, 1, 4, 0.16),
  sphere: new SphereGeometry(1, 16, 12),
  cylinder: new CylinderGeometry(1, 1, 1, 16),
  capsule: new CapsuleGeometry(0.5, 1, 4, 10),
  ring: new TorusGeometry(1, 0.055, 6, 20),
};
const materials = new Map();
export function material(color, roughness = 0.65, metalness = 0) {
  const key = `${color}:${roughness}:${metalness}`;
  if (!materials.has(key))
    materials.set(
      key,
      new MeshStandardMaterial({ color, roughness, metalness }),
    );
  return materials.get(key);
}

export function Shape({
  type = "box",
  color = "#deddd8",
  roughness,
  metalness,
  ...props
}) {
  return (
    <mesh
      geometry={geometry[type]}
      material={material(color, roughness, metalness)}
      dispose={null}
      {...props}
    />
  );
}
