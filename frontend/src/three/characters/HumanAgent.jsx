import { useLayoutEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { Part } from "./CharacterGeometry";
import { Arm, Leg, Head, Outfit } from "./CharacterRig";
import { characterProfiles } from "./characterProfiles";
import { samplePose } from "./pose";
import { animationLabels } from "../../features/office/layout";
import { officeSimulation, useOfficeStore } from "../../stores/officeStore";

const blend = (current, target, delta) =>
  current + (target - current) * (1 - Math.exp(-delta * 12));
const rotations = [
  ["leftArm", "x"],
  ["rightArm", "x"],
  ["leftElbow", "x"],
  ["rightElbow", "x"],
  ["leftThigh", "x"],
  ["rightThigh", "x"],
  ["leftKnee", "x"],
  ["rightKnee", "x"],
  ["leftFoot", "x"],
  ["rightFoot", "x"],
];

export default function HumanAgent({ definition, index }) {
  const root = useRef();
  const hips = useRef();
  const torso = useRef();
  const tablet = useRef();
  const joints = useRef({});
  const pose = useRef({});
  const rotation = useRef(definition.home.rotation);
  const appearance = characterProfiles[definition.id];
  const selectedId = useOfficeStore((state) => state.selectedId);
  const hoveredId = useOfficeStore((state) => state.hoveredId);
  const selected = selectedId === definition.id;
  const hovered = hoveredId === definition.id;
  useLayoutEffect(() => {
    const agent = officeSimulation.agents[index];
    const initial = samplePose(agent, pose.current);
    hips.current.position.y = initial.hip;
    torso.current.rotation.x = initial.lean;
    root.current.rotation.y = agent.rotation;
    for (const [name, axis] of rotations)
      joints.current[name].rotation[axis] = initial[name];
    joints.current.leftArm.rotation.z = initial.leftSplay;
    joints.current.rightArm.rotation.z = initial.rightSplay;
    joints.current.head.rotation.x = initial.headX;
    joints.current.head.rotation.y = initial.headY;
    tablet.current.visible = initial.tablet;
  }, [index]);
  useFrame((_, delta) => {
    const agent = officeSimulation.agents[index];
    if (!root.current || !agent) return;
    samplePose(agent, pose.current);
    const target = pose.current;
    root.current.position.set(agent.position[0], 0, agent.position[1]);
    const angle = Math.atan2(
      Math.sin(agent.rotation - rotation.current),
      Math.cos(agent.rotation - rotation.current),
    );
    rotation.current += angle * (1 - Math.exp(-delta * 13));
    root.current.rotation.y = rotation.current;
    hips.current.position.y = blend(hips.current.position.y, target.hip, delta);
    torso.current.rotation.x = blend(
      torso.current.rotation.x,
      target.lean,
      delta,
    );
    for (const [name, axis] of rotations)
      if (joints.current[name])
        joints.current[name].rotation[axis] = blend(
          joints.current[name].rotation[axis],
          target[name],
          delta,
        );
    joints.current.leftArm.rotation.z = blend(
      joints.current.leftArm.rotation.z,
      target.leftSplay,
      delta,
    );
    joints.current.rightArm.rotation.z = blend(
      joints.current.rightArm.rotation.z,
      target.rightSplay,
      delta,
    );
    joints.current.head.rotation.x = blend(
      joints.current.head.rotation.x,
      target.headX,
      delta,
    );
    joints.current.head.rotation.y = blend(
      joints.current.head.rotation.y,
      target.headY,
      delta,
    );
    tablet.current.visible = target.tablet;
  });
  return (
    <group
      name={`agent-${definition.id}`}
      ref={root}
      userData={{ characterVersion: 2, profileId: definition.id }}
      position={[...definition.position.slice(0, 1), 0, definition.position[1]]}
      onPointerOver={(event) => {
        event.stopPropagation();
        useOfficeStore.getState().hoverAgent(definition.id);
      }}
      onPointerOut={() => useOfficeStore.getState().hoverAgent(null)}
      onClick={(event) => {
        event.stopPropagation();
        useOfficeStore.getState().selectAgent(definition.id);
      }}
    >
      {(selected || hovered) && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
          <ringGeometry args={[0.36, selected ? 0.405 : 0.385, 40]} />
          <meshBasicMaterial
            color={selected ? "#2563eb" : "#60a5fa"}
            transparent
            opacity={0.65}
            depthWrite={false}
          />
        </mesh>
      )}
      <group ref={hips} position={[0, definition.seated ? 0.55 : 0.88, 0]}>
        <Leg side="left" appearance={appearance} joints={joints} />
        <Leg side="right" appearance={appearance} joints={joints} />
        <Part type="pelvis" color={appearance.trousers} />
        <group ref={torso}>
          <Outfit appearance={appearance} />
          <Head appearance={appearance} joints={joints} />
          <Arm side="left" appearance={appearance} joints={joints} />
          <Arm side="right" appearance={appearance} joints={joints} />
          <group
            ref={tablet}
            position={[0, 0.17, -0.42]}
            rotation={[-0.65, 0, 0]}
          >
            <Part scale={[0.3, 0.38, 0.02]} color="#344459" />
            <Part
              position={[0, 0, -0.012]}
              scale={[0.26, 0.33, 0.004]}
              color="#e8f0f7"
            />
          </group>
        </group>
      </group>
      {hovered && (
        <Html
          position={[0, 2.3, 0]}
          center
          style={{ pointerEvents: "none" }}
          zIndexRange={[15, 0]}
        >
          <div className="office-agent-tooltip">
            <strong>{definition.name}</strong>
            <span>{definition.role}</span>
            <small>
              {animationLabels[officeSimulation.agents[index].animation]} ·{" "}
              {officeSimulation.agents[index].currentTask}
            </small>
          </div>
        </Html>
      )}
    </group>
  );
}
