export function samplePose(agent, output = {}) {
  const time = agent.phaseTime;
  const seated = agent.seated;
  const breathe = Math.sin(time * 1.7 + agent.index) * 0.012;
  Object.assign(output, {
    hip: 0.88 - seated * 0.33,
    lean: seated * 0.07 + breathe,
    headX: 0.02,
    headY: Math.sin(time * 0.55 + agent.index) * 0.045,
    leftArm: 0.08,
    rightArm: 0.08,
    leftElbow: 0.16,
    rightElbow: 0.16,
    leftSplay: 0.06,
    rightSplay: -0.06,
    leftThigh: seated * 1.45,
    rightThigh: seated * 1.45,
    leftKnee: -seated * 1.45,
    rightKnee: -seated * 1.45,
    leftFoot: 0,
    rightFoot: 0,
    tablet: false,
  });
  if (agent.animation === "walking") {
    const phase = (agent.distanceWalked / 0.735) % 1;
    for (const [side, offset] of [
      ["left", 0],
      ["right", 0.5],
    ]) {
      const legPhase = (phase + offset) % 1;
      let z;
      let lift;
      if (legPhase < 0.6) {
        z = -0.22 + (legPhase / 0.6) * 0.44;
        lift = 0;
      } else {
        const swing = (legPhase - 0.6) / 0.4;
        z = 0.22 - swing * 0.44;
        lift = Math.sin(swing * Math.PI) * 0.12;
      }
      const vertical = output.hip - 0.075 - lift;
      const length = Math.min(0.829, Math.hypot(z, vertical));
      const upper = 0.42;
      const lower = 0.41;
      const thigh =
        Math.atan2(-z, vertical) +
        Math.acos(
          Math.max(
            -1,
            Math.min(
              1,
              (upper * upper + length * length - lower * lower) /
                (2 * upper * length),
            ),
          ),
        );
      const knee = -(
        Math.PI -
        Math.acos(
          Math.max(
            -1,
            Math.min(
              1,
              (upper * upper + lower * lower - length * length) /
                (2 * upper * lower),
            ),
          ),
        )
      );
      output[`${side}Thigh`] = thigh;
      output[`${side}Knee`] = knee;
      output[`${side}Foot`] = -thigh - knee;
    }
    output.leftArm = Math.sin(phase * Math.PI * 2) * 0.35;
    output.rightArm = -output.leftArm;
    output.lean = 0.035;
  } else if (agent.animation === "typing" || agent.animation === "sitting") {
    output.leftArm = 0.72 + Math.sin(time * 8) * 0.025;
    output.rightArm = 0.72 + Math.cos(time * 9) * 0.025;
    output.leftElbow = 0.84 + Math.sin(time * 11) * 0.055;
    output.rightElbow = 0.84 + Math.cos(time * 12) * 0.055;
    output.headX = 0.12;
  } else if (["reading", "reviewing"].includes(agent.animation)) {
    output.leftArm = 0.65;
    output.rightArm = 0.65;
    output.leftElbow = 1.25;
    output.rightElbow = 1.25;
    output.headX = 0.19;
    output.tablet = true;
  } else if (agent.animation === "thinking") {
    output.rightArm = 0.7;
    output.rightElbow = 2.1;
    output.rightSplay = -0.2;
    output.headX = 0.04;
    output.headY = Math.sin(time * 0.5) * 0.12;
  } else if (["talking", "reporting", "listening"].includes(agent.animation)) {
    output.headX = Math.sin(time * 2.8) * 0.05;
    output.headY = Math.sin(time * 0.9) * 0.12;
    if (agent.animation === "listening")
      output.headY += agent.lookRotation || 0;
    if (agent.animation !== "listening") {
      output.rightArm = 0.35 + Math.sin(time * 2) * 0.12;
      output.rightElbow = 0.9 + Math.cos(time * 1.8) * 0.18;
      output.rightSplay = -0.25;
    }
    if (agent.animation === "reporting") {
      output.leftArm = 0.6;
      output.leftElbow = 1.3;
      output.tablet = true;
    }
  } else if (agent.animation === "resting") {
    output.headY = Math.sin(time * 0.6) * 0.16;
    output.leftArm = -0.1;
    output.rightElbow = 0.6;
  }
  return output;
}
