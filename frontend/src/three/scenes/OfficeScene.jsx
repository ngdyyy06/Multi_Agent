import { Suspense, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ACESFilmicToneMapping, PCFShadowMap } from "three";
import OfficeInterior from "../furniture/OfficeInterior";
import HumanAgent from "../characters/HumanAgent";
import OfficeCamera from "../cameras/OfficeCamera";
import {
  officeSimulation,
  officeView,
  useOfficeStore,
} from "../../stores/officeStore";

function SimulationClock() {
  const setFrameloop = useThree((state) => state.setFrameloop);
  const running = useOfficeStore((state) => state.snapshot.running);
  useFrame((state, delta) => {
    officeSimulation.update(delta);
    officeView.scene = state.scene;
    officeView.renderer = state.gl;
    officeView.camera = state.camera;
    officeView.frames++;
  }, -1);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (media.matches) officeSimulation.setRunning(false);
    const visibility = () => {
      if (document.hidden) officeSimulation.setRunning(false);
      setFrameloop(
        document.hidden
          ? "never"
          : officeSimulation.running
            ? "always"
            : "demand",
      );
    };
    document.addEventListener("visibilitychange", visibility);
    return () => document.removeEventListener("visibilitychange", visibility);
  }, [setFrameloop]);
  useEffect(() => {
    if (!document.hidden) setFrameloop(running ? "always" : "demand");
  }, [running, setFrameloop]);
  return null;
}

function GraphicsSettings({ quality }) {
  const { gl, scene, invalidate } = useThree();
  const setError = useOfficeStore((state) => state.setRenderError);
  useEffect(() => {
    const handleContextLost = (event) => {
      event.preventDefault();
      officeSimulation.setRunning(false);
      setError("Trình duyệt đã mất kết nối WebGL.");
    };
    gl.domElement.addEventListener("webglcontextlost", handleContextLost);
    return () =>
      gl.domElement.removeEventListener("webglcontextlost", handleContextLost);
  }, [gl, setError]);
  useFrame(() => {
    gl.shadowMap.enabled = quality !== "low";
  }, -2);
  useEffect(() => {
    gl.shadowMap.enabled = quality !== "low";
    gl.shadowMap.autoUpdate = quality !== "low";
    scene.traverse((object) => {
      if (object.isLight && object.shadow?.map) {
        object.shadow.map.dispose();
        object.shadow.map = null;
      }
    });
    gl.shadowMap.needsUpdate = true;
    invalidate();
  }, [quality, gl, scene, invalidate]);
  return null;
}

export default function OfficeScene() {
  const quality = useOfficeStore((state) => state.quality);
  return (
    <Canvas
      className="office-canvas"
      role="img"
      aria-label="Văn phòng 3D với các Agent hình người. Dùng danh sách đội ngũ để chọn Agent bằng bàn phím."
      shadows={quality !== "low"}
      dpr={quality === "high" ? [1, 1.75] : quality === "low" ? 1 : [1, 1.25]}
      gl={{
        antialias: quality !== "low",
        alpha: true,
        powerPreference: "high-performance",
        toneMapping: ACESFilmicToneMapping,
      }}
      onPointerMissed={(event) => {
        if (event.type === "click") useOfficeStore.getState().selectAgent(null);
      }}
      onCreated={({ gl, scene }) => {
        officeView.scene = scene;
        officeView.renderer = gl;
        gl.setClearColor("#eef5fe", 0);
        gl.shadowMap.type = PCFShadowMap;
        gl.toneMappingExposure = 1.0;
      }}
    >
      <OfficeCamera />
      <GraphicsSettings quality={quality} />
      <ambientLight intensity={0.65} />
      <hemisphereLight args={["#f0f7ff", "#d9ceb9", 1.25]} />
      <directionalLight
        position={[-3, 12, 7]}
        intensity={1.85}
        color="#fff9ee"
        castShadow={quality !== "low"}
        shadow-mapSize={quality === "high" ? [2048, 2048] : [1024, 1024]}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
        shadow-camera-far={45}
        shadow-bias={-0.0005}
        shadow-normalBias={0.025}
        shadow-radius={3}
      />
      <directionalLight position={[7, 7, -5]} intensity={0.9} color="#eef7ff" />
      <SimulationClock />
      <Suspense fallback={null}>
        <OfficeInterior />
        {officeSimulation.agents.map((agent, index) => (
          <HumanAgent key={agent.id} definition={agent} index={index} />
        ))}
      </Suspense>
    </Canvas>
  );
}
