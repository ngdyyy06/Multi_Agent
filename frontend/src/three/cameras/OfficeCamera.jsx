import { useEffect, useRef } from "react";
import { useThree } from "@react-three/fiber";
import { OrthographicCamera } from "@react-three/drei";
import { Vector3 } from "three";
import { useOfficeStore } from "../../stores/officeStore";

// Fixed architectural isometric view. No controls attach wheel, mouse, touch,
// keyboard-orbit or pan handlers. Camera commands accept button zoom only.
const POSITION = [22, 17, 17];
const TARGET = new Vector3(0, 0.9, 0);
export default function OfficeCamera() {
  const camera = useRef();
  const factor = useRef(1);
  const size = useThree((state) => state.size);
  const invalidate = useThree((state) => state.invalidate);
  const command = useOfficeStore((state) => state.cameraCommand);
  const base = useRef(30);
  useEffect(() => {
    const current = camera.current;
    if (!current) return;
    current.position.set(...POSITION);
    current.lookAt(TARGET);
    current.updateMatrixWorld();
    const right = new Vector3().setFromMatrixColumn(current.matrixWorld, 0);
    const up = new Vector3().setFromMatrixColumn(current.matrixWorld, 1);
    const width = Math.abs(right.x) * 17.2 + Math.abs(right.z) * 13.2;
    const height =
      Math.abs(up.x) * 17.2 + Math.abs(up.y) * 3.8 + Math.abs(up.z) * 13.2;
    base.current = Math.min(
      Math.max(100, size.width - 36) / width,
      Math.max(160, size.height - 112) / height,
    );
    current.zoom = base.current * factor.current;
    current.updateProjectionMatrix();
    invalidate();
  }, [size.width, size.height, invalidate]);
  useEffect(() => {
    if (!camera.current || !["in", "out"].includes(command?.action)) return;
    factor.current = Math.max(
      0.8,
      Math.min(2.2, factor.current * (command.action === "in" ? 1.2 : 1 / 1.2)),
    );
    camera.current.zoom = base.current * factor.current;
    camera.current.updateProjectionMatrix();
    invalidate();
  }, [command, invalidate]);
  return (
    <OrthographicCamera
      ref={camera}
      makeDefault
      position={POSITION}
      zoom={30}
      near={0.1}
      far={120}
    />
  );
}
