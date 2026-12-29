import { useLayoutEffect, useRef, useMemo } from "react";
import { Color, Object3D, CanvasTexture, SRGBColorSpace } from "three";
import { Shape } from "./Primitives";
export default function OfficeFloor() {
  const ref = useRef();
  const grain = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fffdf6";
    ctx.fillRect(0, 0, 128, 512);
    let seed = 41;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let i = 0; i < 100; i++) {
      const x = rand() * 128;
      ctx.strokeStyle = `rgba(124,89,49,${0.025 + rand() * 0.055})`;
      ctx.lineWidth = 0.3 + rand();
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.bezierCurveTo(
        x + rand() * 8 - 4,
        150,
        x + rand() * 8 - 4,
        350,
        x + rand() * 6 - 3,
        512,
      );
      ctx.stroke();
    }
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    return texture;
  }, []);
  useLayoutEffect(() => {
    const transform = new Object3D();
    const color = new Color();
    for (let x = 0; x < 42; x++)
      for (let z = 0; z < 8; z++) {
        const index = x * 8 + z;
        transform.position.set(
          -8.2 + x * 0.4 + (z % 2) * 0.2,
          -0.037,
          -5.6 + z * 1.6,
        );
        transform.updateMatrix();
        ref.current.setMatrixAt(index, transform.matrix);
        color.set(
          ["#DABD96", "#E2C8A6", "#D5B88F", "#E5CEAE"][(x * 7 + z * 3) % 4],
        );
        ref.current.setColorAt(index, color);
      }
    ref.current.instanceMatrix.needsUpdate = true;
  }, []);
  return (
    <>
      <Shape
        receiveShadow
        position={[0, -0.23, 0]}
        scale={[17.0, 0.4, 13.0]}
        color="#e6d6bd"
      />
      <instancedMesh ref={ref} args={[null, null, 336]} receiveShadow>
        <boxGeometry args={[0.395, 0.06, 1.59]} />
        <meshStandardMaterial roughness={0.72} map={grain} />
      </instancedMesh>
    </>
  );
}
