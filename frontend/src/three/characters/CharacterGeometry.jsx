import {
  CapsuleGeometry,
  CatmullRomCurve3,
  LatheGeometry,
  Matrix4,
  Quaternion,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  Euler,
  Shape,
  ShapeGeometry,
  ExtrudeGeometry,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { material } from "../furniture/Primitives";

function garment(female = false) {
  const profile = [
    [0, 0],
    [0.17, 0],
    [0.2, 0.035],
    [female ? 0.175 : 0.2, 0.17],
    [female ? 0.17 : 0.215, 0.3],
    [0.235, 0.445],
    [0.215, 0.5],
    [0.14, 0.55],
    [0.075, 0.58],
    [0, 0.58],
  ];
  const geometry = new LatheGeometry(
    profile.map(([x, y]) => new Vector2(x, y)),
    32,
  );
  geometry.scale(1, 1, 0.65);
  return geometry;
}
function face() {
  const geometry = new SphereGeometry(1, 40, 28);
  const position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++) {
    const y = position.getY(i);
    const jaw = y < -0.15 ? 1 + (y + 0.15) * 0.18 : 1;
    position.setXYZ(
      i,
      position.getX(i) * 0.252 * jaw,
      y * 0.3,
      position.getZ(i) * 0.226,
    );
  }
  geometry.computeVertexNormals();
  return geometry;
}
function limb(profile, depth = 1) {
  const geometry = new LatheGeometry(
    profile.map(([r, y]) => new Vector2(r, y)),
    24,
  );
  geometry.scale(1, 1, depth);
  return geometry;
}
function hairCap() {
  const geometry = new SphereGeometry(1, 40, 20);
  // A fitted crown whose hairline rises over the face and lowers at the nape.
  const position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i),
      y = position.getY(i),
      z = position.getZ(i);
    const phi = Math.atan2(x, z);
    const front = (1 - Math.cos(phi)) / 2;
    const theta = Math.acos(Math.max(-1, Math.min(1, y)));
    const mapped = (theta / Math.PI) * (1.82 - front * 0.77);
    position.setXYZ(
      i,
      Math.sin(mapped) * Math.sin(phi) * 0.265,
      Math.cos(mapped) * 0.312 + 0.018,
      Math.sin(mapped) * Math.cos(phi) * 0.24 + 0.008,
    );
  }
  geometry.computeVertexNormals();
  return geometry;
}
function pelvis() {
  const outline=new Shape();outline.moveTo(-.17,.035);outline.lineTo(.17,.035);outline.lineTo(.18,-.10);outline.lineTo(.035,-.10);outline.quadraticCurveTo(0,-.052,-.035,-.10);outline.lineTo(-.18,-.10);outline.closePath();
  const result=new ExtrudeGeometry(outline,{depth:.22,bevelEnabled:true,bevelThickness:.012,bevelSize:.012,bevelSegments:3,steps:1});result.translate(0,0,-.11);return result;
}
const geometry = {
  pelvis: pelvis(),
  softBox: new RoundedBoxGeometry(1, 1, 1, 4, 0.14),
  sphere: new SphereGeometry(1, 20, 14),
  capsule: new CapsuleGeometry(0.5, 1, 8, 16),
  ring: new TorusGeometry(1, 0.035, 8, 40),
  face: face(),
  hair: hairCap(),
  maleTorso: garment(),
  femaleTorso: garment(true),
  upperArm: limb(
    [
      [0, -0.31],
      [0.055, -0.31],
      [0.065, -0.28],
      [0.075, -0.09],
      [0.078, -0.025],
      [0.065, 0.025],
      [0, 0.045],
    ],
    1.08,
  ),
  forearm: limb(
    [
      [0, -0.27],
      [0.049, -0.27],
      [0.053, -0.23],
      [0.065, -0.03],
      [0.06, 0.018],
      [0, 0.025],
    ],
    1.05,
  ),
  thigh: limb(
    [
      [0, -0.44],
      [0.071, -0.44],
      [0.08, -0.39],
      [0.09, -0.1],
      [0.086, 0.02],
      [0, 0.035],
    ],
    1.08,
  ),
  shin: limb(
    [
      [0, -0.405],
      [0.066, -0.405],
      [0.067, -0.36],
      [0.076, -0.03],
      [0.071, 0.02],
      [0, 0.025],
    ],
    1.05,
  ),
};
const curves = new Map();
export function panel(points) {
  const key = JSON.stringify(points);
  if (!curves.has(key)) {
    const outline = new Shape();
    outline.moveTo(...points[0]);
    points.slice(1).forEach((p) => outline.lineTo(...p));
    outline.closePath();
    const geo = new ShapeGeometry(outline);
    // Face outward toward local -Z, the avatar's forward axis.
    geo.rotateY(Math.PI);
    curves.set(key, geo);
  }
  return curves.get(key);
}
export function curve(points, radius = 0.008) {
  const key = JSON.stringify([points, radius]);
  if (!curves.has(key))
    curves.set(
      key,
      new TubeGeometry(
        new CatmullRomCurve3(points.map((p) => new Vector3(...p))),
        16,
        radius,
        6,
        false,
      ),
    );
  return curves.get(key);
}
export function Part({
  type = "softBox",
  color,
  roughness = 0.78,
  metalness = 0,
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

// Bake static face/hair/clothing pieces by material once per bounded character profile.
// Animated joints stay separate. No geometry is allocated by the frame loop.
const assemblies = new Map();
export function Assembly({ cacheKey, parts }) {
  if (!assemblies.has(cacheKey)) {
    const batches = new Map();
    for (const part of parts) {
      const mat = material(
        part.color,
        part.roughness ?? 0.78,
        part.metalness ?? 0,
      );
      if (!batches.has(mat)) batches.set(mat, []);
      const transform = new Matrix4().compose(
        new Vector3(...(part.position || [0, 0, 0])),
        new Quaternion().setFromEuler(
          new Euler(...(part.rotation || [0, 0, 0])),
        ),
        new Vector3(...(part.scale || [1, 1, 1])),
      );
      const source = part.geometry || geometry[part.type || "softBox"];
      const copy = (
        source.index ? source.toNonIndexed() : source.clone()
      ).applyMatrix4(transform);
      // Tube and sphere geometries share position/normal/uv attributes.
      batches.get(mat).push(copy);
    }
    assemblies.set(
      cacheKey,
      [...batches].map(([mat, geometries]) => {
        const merged = mergeGeometries(geometries, false);
        geometries.forEach((g) => g.dispose());
        merged.computeBoundingSphere();
        return { geometry: merged, material: mat };
      }),
    );
  }
  return (
    <group dispose={null}>
      {assemblies.get(cacheKey).map((part, index) => (
        <mesh
          key={index}
          geometry={part.geometry}
          material={part.material}
          castShadow
          receiveShadow
        />
      ))}
    </group>
  );
}
