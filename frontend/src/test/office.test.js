import { describe, expect, it } from "vitest";
import { OfficeSimulation } from "../features/office/OfficeSimulation";
import {
  desks,
  obstacles,
  meetingSlots,
  restSlots,
} from "../features/office/layout";
import {
  findPath,
  segmentClear,
  pointBlocked,
} from "../features/office/navigation";
import { collaborationFor } from "../features/office/businessFlow";
import { samplePose } from "../three/characters/pose";

describe("Điều hướng văn phòng 3D", () => {
  it("tất cả 8 bàn có đường đến CEO, khu họp và khu nghỉ", () => {
    for (let index = 0; index < desks.length; index++) {
      const desk = desks[index];
      const blockers = obstacles.filter(
        (item) => item.id !== `chair-${desk.agentId}`,
      );
      expect(segmentClear(desk.stand, desk.exit, blockers), desk.agentId).toBe(
        true,
      );
      for (const target of [
        desks[0].visit,
        meetingSlots[index],
        restSlots[index],
      ]) {
        const path = findPath(desk.exit, target, blockers);
        expect(path, `${desk.agentId} → ${target}`).not.toBeNull();
        let previous = desk.exit;
        for (const point of path) {
          expect(segmentClear(previous, point, blockers)).toBe(true);
          previous = point;
        }
      }
    }
  });
  it("từ chối điểm trong bàn và tìm đường vòng vật cản", () => {
    expect(pointBlocked([desks[2].x, desks[2].z])).toBe(true);
    expect(findPath([2.6, 4.5], [desks[2].x, desks[2].z])).toBeNull();
    const path = findPath([-6.7, 2.5], [3.9, -4.9]);
    expect(path.length).toBeGreaterThan(1);
  });
});

describe("Mô phỏng và animation người", () => {
  it("đứng dậy, di chuyển tránh đồ đạc, trao đổi, quay về và ngồi đúng bàn", () => {
    const simulation = new OfficeSimulation();
    simulation.autoplay = false;
    simulation.requestTravel("frontend", "backend");
    const seen = new Set();
    for (let frame = 0; frame < 60 * 65; frame++) {
      simulation.update(1 / 60);
      const agent = simulation.agents.find((item) => item.id === "frontend");
      seen.add(agent.animation);
      if (agent.stage === "walking")
        expect(
          pointBlocked(
            agent.position,
            obstacles.filter((item) => item.id !== "chair-frontend"),
          ),
        ).toBe(false);
    }
    const agent = simulation.agents.find((item) => item.id === "frontend");
    expect([...seen]).toEqual(
      expect.arrayContaining([
        "standingUp",
        "walking",
        "talking",
        "sittingDown",
        "typing",
      ]),
    );
    expect(agent.position).toEqual(agent.home.seat);
    expect(agent.seated).toBe(1);
    expect(agent.rotation).toBe(agent.home.rotation);
  });
  it("xếp hàng nhiều Agent và không để hai người đi xuyên nhau", () => {
    const simulation = new OfficeSimulation();
    simulation.autoplay = false;
    simulation.agents.forEach((agent) =>
      simulation.requestTravel(agent.id, "meeting", { autoReturn: false }),
    );
    for (let frame = 0; frame < 60 * 180; frame++) {
      simulation.update(1 / 60);
      for (let a = 0; a < simulation.agents.length; a++)
        for (let b = a + 1; b < simulation.agents.length; b++) {
          expect(
            Math.hypot(
              simulation.agents[a].position[0] -
                simulation.agents[b].position[0],
              simulation.agents[a].position[1] -
                simulation.agents[b].position[1],
            ),
          ).toBeGreaterThanOrEqual(0.5);
        }
    }
    expect(
      simulation.agents.map((agent) => ({
        id: agent.id,
        stage: agent.stage,
        position: agent.position,
        task: agent.currentTask,
      })),
    ).toEqual(
      expect.arrayContaining(
        simulation.agents.map((agent) =>
          expect.objectContaining({ id: agent.id, stage: "visiting" }),
        ),
      ),
    );
  });
  it("pause toàn cục và pause từng Agent giữ nguyên thời gian/pose", () => {
    const simulation = new OfficeSimulation();
    simulation.autoplay = false;
    simulation.setRunning(false);
    simulation.update(1);
    expect(simulation.time).toBe(0);
    simulation.setRunning(true);
    simulation.pauseAgent("backend");
    const agent = simulation.agents.find((item) => item.id === "backend");
    const original = samplePose(agent);
    simulation.update(0.04);
    expect(samplePose(agent)).toEqual(original);
  });

  it("kết thúc trao đổi khi người dùng yêu cầu về bàn sớm", () => {
    const simulation = new OfficeSimulation();
    simulation.autoplay = false;
    simulation.requestTravel("frontend", "backend");
    const visitor = simulation.agents.find((agent) => agent.id === "frontend");
    const partner = simulation.agents.find((agent) => agent.id === "backend");
    for (
      let frame = 0;
      frame < 60 * 30 && visitor.stage !== "visiting";
      frame++
    )
      simulation.update(1 / 60);
    expect(partner.animation).toBe("listening");
    simulation.requestTravel(visitor.id, "home", { autoReturn: false });
    simulation.update(1 / 60);
    expect(partner.animation).toBe("typing");
    expect(partner.lookRotation).toBe(0);
  });
  it("các khớp tay thực sự đổi theo animation, bước chân gắn với quãng đường", () => {
    const simulation = new OfficeSimulation();
    simulation.autoplay = false;
    const agent = simulation.agents[2];
    const before = samplePose(agent);
    simulation.update(0.05);
    const after = samplePose(agent);
    expect(after.leftElbow).not.toBe(before.leftElbow);
    agent.animation = "walking";
    agent.seated = 0;
    agent.distanceWalked = 0.1;
    const walking = samplePose(agent);
    agent.distanceWalked = 0.3;
    expect(samplePose(agent).leftThigh).not.toBe(walking.leftThigh);
  });
  it("workflow chỉ là Demo, có tiến trình, đủ CEO đến QA và báo cáo cuối", () => {
    const simulation = new OfficeSimulation();
    simulation.autoplay = false;
    expect(simulation.startWorkflow("")).toBe(false);
    expect(simulation.startWorkflow("Dựng giao diện đăng nhập")).toBe(true);
    for (
      let frame = 0;
      frame < 20 * 600 && simulation.workflow.status !== "completed";
      frame++
    )
      simulation.update(0.05);
    expect({
      status: simulation.workflow.status,
      phase: simulation.workflow.phase,
      queue: simulation.queue,
      active: simulation.activeTravel,
    }).toMatchObject({ status: "completed" });
    expect(simulation.time).toBeGreaterThan(40);
    expect(simulation.workflow.progress).toBe(100);
    expect(
      simulation.events.some((event) => event.text.includes("QA kiểm thử")),
    ).toBe(true);
  });
});

describe("Điều phối đúng vai trò", () => {
  it("từ chối tuyến không đúng nghiệp vụ và giữ tuyến hợp tác", () => {
    const sim = new OfficeSimulation();
    sim.autoplay = false;
    expect(sim.requestTravel("frontend", "database")).toBe(false);
    expect(sim.requestTravel("qa", "ceo")).toBe(false);
    expect(sim.requestTravel("backend", "database")).toBe(true);
    expect(sim.requestTravel("tech-lead", "ceo")).toBe(true);
  });
  it("chờ đối tác đang rời bàn thay vì gặp một ghế trống", () => {
    const sim = new OfficeSimulation();
    sim.autoplay = false;
    sim.requestTravel("backend", "rest", { autoReturn: false });
    for (
      let i = 0;
      i < 1000 &&
      sim.agents.find((a) => a.id === "backend").stage !== "visiting";
      i++
    )
      sim.update(0.05);
    sim.requestTravel("frontend", "backend");
    for (let i = 0; i < 50; i++) sim.update(0.05);
    const frontend = sim.agents.find((a) => a.id === "frontend");
    expect(frontend.stage).toBe("working");
    expect(frontend.currentTask).toContain("Chờ Backend");
  });
  it("chỉ chuyển bước Demo sau khi chuyến nhận việc thực sự quay về bàn", () => {
    const sim = new OfficeSimulation();
    sim.autoplay = false;
    sim.startWorkflow("Kiểm tra luồng");
    for (let i = 0; i < 100; i++) sim.update(0.05);
    expect(sim.workflow.step).toBe(1);
    const lead = sim.agents.find((a) => a.id === "tech-lead");
    sim.pauseAgent("tech-lead");
    for (let i = 0; i < 1000; i++) sim.update(0.05);
    expect(sim.workflow.step).toBe(1);
    expect(sim.workflow.status).toBe("running");
    expect(lead.lastCompletedTrip).not.toBe(sim.workflow.token);
  });
});

it("CEO quay lưng về tường tên công ty, điểm tiếp khách ở trước bàn", () => {
  const ceo = desks.find((d) => d.agentId === "ceo");
  expect(-Math.sin(ceo.rotation)).toBeCloseTo(1);
  expect(ceo.seat[0]).toBeLessThan(ceo.x);
  expect(ceo.seat[1]).toBeCloseTo(ceo.z);
  expect(ceo.visit[0]).toBeGreaterThan(ceo.x);
  expect(ceo.footprint.width).toBeCloseTo(1.08);
  expect(ceo.footprint.depth).toBeCloseTo(2.6);
});

it("mọi cặp vai trò được phép đều có lối đến điểm trao đổi của nhau", () => {
  for (const from of desks)
    for (const to of desks) {
      if (!collaborationFor(from.agentId, to.agentId)) continue;
      const blockers = obstacles.filter(
        (item) => item.id !== `chair-${from.agentId}`,
      );
      const path = findPath(from.exit, to.visit, blockers);
      expect(path, `${from.agentId} → ${to.agentId}`).not.toBeNull();
      let previous = from.exit;
      for (const point of path) {
        expect(segmentClear(previous, point, blockers)).toBe(true);
        previous = point;
      }
    }
});
