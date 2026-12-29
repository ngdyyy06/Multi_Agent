import { agents as definitions } from "../departments/data";
import {
  desks,
  obstacles,
  meetingSlots,
  restSlots,
  animationLabels,
  loungeCenter,
} from "./layout";
import { findPath, segmentClear, AGENT_RADIUS } from "./navigation";
import {
  collaborationFor,
  businessTours,
  workflowPhases,
} from "./businessFlow";

const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const workingAnimation = (id) =>
  id === "ceo"
    ? "thinking"
    : id === "tech-lead" || id === "code-review"
      ? "reviewing"
      : "typing";

export class OfficeSimulation {
  constructor() {
    this.listeners = new Set();
    this.reset();
  }
  reset() {
    this.time = 0;
    this.running = true;
    this.autoplay = true;
    this.speed = 1;
    this.activeTravel = null;
    this.queue = [];
    this.nextNavigationAttempt = 0;
    this.nextTour = 3;
    this.tourIndex = 0;
    this.workflow = null;
    this.serial = 0;
    this.agents = definitions.map((definition, index) => ({
      ...definition,
      index,
      home: desks.find((desk) => desk.agentId === definition.id),
      position: [...desks.find((desk) => desk.agentId === definition.id).seat],
      rotation: desks.find((desk) => desk.agentId === definition.id).rotation,
      animation: workingAnimation(definition.id),
      seated: 1,
      paused: false,
      stage: "working",
      phaseTime: 0,
      distanceWalked: 0,
      path: [],
      pathIndex: 0,
      currentTask: "Mô phỏng làm việc tại bàn",
      destination: null,
      dwell: 0,
      partnerId: null,
      chairOffset: 0,
      engagedBy: null,
      tripToken: null,
      lastCompletedTrip: null,
    }));
    this.events = [];
    this.event(`Đã mở văn phòng Demo với ${this.agents.length} Agent.`);
    this.publish();
  }
  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
  publish() {
    for (const listener of this.listeners) listener(this.getSnapshot());
  }
  event(text, agentId = null) {
    this.events.unshift({ id: ++this.serial, time: this.time, text, agentId });
    this.events = this.events.slice(0, 40);
  }
  getSnapshot() {
    return {
      time: this.time,
      running: this.running,
      autoplay: this.autoplay,
      speed: this.speed,
      activeTravel: this.activeTravel,
      queueLength: this.queue.length,
      events: this.events.slice(0, 8),
      workflow: this.workflow ? { ...this.workflow } : null,
      agents: this.agents.map((agent) => ({
        id: agent.id,
        name: agent.name,
        role: agent.role,
        initials: agent.initials,
        departmentId: agent.departmentId,
        desk: agent.desk,
        animation: agent.animation,
        label: agent.paused ? "Tạm dừng" : animationLabels[agent.animation],
        paused: agent.paused,
        currentTask: agent.currentTask,
        position: [...agent.position],
        rotation: agent.rotation,
        stage: agent.stage,
        seated: agent.seated,
        distanceWalked: agent.distanceWalked,
        destination: agent.destination?.label || null,
      })),
    };
  }
  setRunning(value) {
    this.running = value;
    this.publish();
  }
  setAutoplay(value) {
    this.autoplay = value;
    this.nextTour = this.time + 5;
    this.publish();
  }
  setSpeed(value) {
    this.speed = [0.5, 1, 1.5].includes(value) ? value : 1;
    this.publish();
  }
  pauseAgent(id) {
    const agent = this.agents.find((item) => item.id === id);
    if (!agent) return;
    agent.paused = !agent.paused;
    this.event(
      `${agent.name} ${agent.paused ? "tạm dừng" : "tiếp tục"} mô phỏng.`,
      id,
    );
    this.publish();
  }
  destinationFor(agent, target) {
    if (target === "home")
      return { point: agent.home.exit, label: "Bàn làm việc", kind: "home" };
    if (target === "meeting")
      return {
        point: meetingSlots[agent.index % meetingSlots.length],
        label: "Khu trao đổi",
        kind: "meeting",
      };
    if (target === "rest")
      return {
        point: restSlots[agent.index % restSlots.length],
        label: "Khu nghỉ",
        kind: "rest",
      };
    const partner = this.agents.find((item) => item.id === target);
    if (
      !partner ||
      partner.id === agent.id ||
      !collaborationFor(agent.id, target)
    )
      return null;
    return {
      point: partner.home.visit,
      label: partner.name,
      kind:
        target === "ceo" || (target === "tech-lead" && agent.id === "qa")
          ? "report"
          : "visit",
      purpose: collaborationFor(agent.id, target),
      partnerId: partner.id,
    };
  }
  requestTravel(id, target = "meeting", options = {}) {
    const agent = this.agents.find((item) => item.id === id);
    if (!agent) return false;
    if (
      this.workflow?.status === "running" &&
      !options.internal &&
      !options.workflowToken
    )
      return false;
    const destination = this.destinationFor(agent, target);
    if (!destination) return false;
    this.queue = this.queue.filter((request) => request.id !== id);
    this.queue.push({
      id,
      destination,
      autoReturn: options.autoReturn ?? true,
      purpose:
        options.purpose ||
        destination.purpose ||
        (target === "home"
          ? "Trở về bàn làm việc"
          : target === "rest"
            ? "Nghỉ ngắn tại góc thư giãn"
            : "Trao đổi tại khu nghỉ"),
      dwell: options.dwell ?? 6,
      token:
        options.workflowToken || (target === "home" ? agent.tripToken : null),
    });
    agent.dwell = 0;
    if (this.activeTravel !== id)
      agent.currentTask = `Chờ di chuyển đến ${destination.label}`;
    this.event(`${agent.name}: xếp lịch đến ${destination.label}.`, id);
    this.publish();
    return true;
  }
  blockersFor(agent) {
    return [
      ...obstacles.filter((item) => item.id !== `chair-${agent.id}`),
      ...this.agents
        .filter((other) => other.id !== agent.id && other.stage !== "working")
        .map((other) => ({
          id: `person-${other.id}`,
          x: other.position[0],
          z: other.position[1],
          width: 0.62,
          depth: 0.62,
        })),
    ];
  }
  beginNextTravel() {
    if (
      this.activeTravel ||
      !this.queue.length ||
      this.time < this.nextNavigationAttempt
    )
      return;
    const requestIndex = this.queue.findIndex((item) => {
      const source = this.agents.find((agent) => agent.id === item.id);
      const partner = this.agents.find(
        (agent) => agent.id === item.destination.partnerId,
      );
      if (!source || source.paused || source.engagedBy) return false;
      if (
        partner &&
        (partner.stage !== "working" || partner.paused || partner.engagedBy)
      ) {
        source.currentTask = `Chờ ${partner.name} về bàn hoặc kết thúc trao đổi`;
        return false;
      }
      return true;
    });
    if (requestIndex < 0) return;
    const request = this.queue.splice(requestIndex, 1)[0];
    const agent = this.agents.find((item) => item.id === request.id);
    if (request.destination.kind === "home" && agent.stage === "working") {
      agent.currentTask = "Mô phỏng làm việc tại bàn";
      return;
    }
    const fromSeat = agent.stage === "working";
    const blockers = this.blockersFor(agent);
    const start = fromSeat ? agent.home.exit : agent.position;
    const path = findPath(start, request.destination.point, blockers);
    if (
      !path ||
      (fromSeat && !segmentClear(agent.home.stand, agent.home.exit, blockers))
    ) {
      agent.currentTask = "Chờ lối đi hoặc vị trí trống";
      this.nextNavigationAttempt = this.time + 0.6;
      this.queue.push(request);
      return;
    }
    this.finishConversation(agent);
    agent.destination = request.destination;
    agent.autoReturn = request.autoReturn;
    agent.partnerId = request.destination.partnerId;
    agent.purpose = request.purpose;
    agent.visitDuration = request.dwell;
    agent.tripToken = request.token;
    if (agent.partnerId)
      this.agents.find((other) => other.id === agent.partnerId).engagedBy =
        agent.id;
    agent.path = fromSeat ? [agent.home.stand, agent.home.exit, ...path] : path;
    agent.pathIndex = 0;
    agent.phaseTime = 0;
    agent.stage = fromSeat ? "standingUp" : "walking";
    agent.animation = fromSeat ? "standingUp" : "walking";
    agent.currentTask = `${request.purpose} · Đến ${request.destination.label}`;
    this.activeTravel = agent.id;
    this.event(
      `${agent.name} ${fromSeat ? "rời bàn" : "di chuyển"} → ${request.destination.label}.`,
      agent.id,
    );
    this.publish();
  }
  arrive(agent) {
    if (agent.destination.kind === "home") {
      agent.stage = "returningSeat";
      agent.path = [agent.home.stand];
      agent.pathIndex = 0;
      agent.animation = "walking";
    } else {
      agent.stage = "visiting";
      agent.animation =
        agent.destination.kind === "rest"
          ? "resting"
          : agent.destination.kind === "report"
            ? "reporting"
            : "talking";
      agent.dwell = agent.visitDuration;
      agent.currentTask = `${agent.purpose} · ${agent.destination.label}`;
      const partner = this.agents.find((item) => item.id === agent.partnerId);
      const lookAt = partner?.position || loungeCenter;
      agent.rotation = Math.atan2(
        -(lookAt[0] - agent.position[0]),
        -(lookAt[1] - agent.position[1]),
      );
      if (partner && partner.stage === "working" && !partner.paused) {
        partner.animation = "listening";
        partner.currentTask = `Trao đổi với ${agent.name}`;
        const towardVisitor = Math.atan2(
          -(agent.position[0] - partner.position[0]),
          -(agent.position[1] - partner.position[1]),
        );
        partner.lookRotation = Math.max(
          -1.15,
          Math.min(
            1.15,
            Math.atan2(
              Math.sin(towardVisitor - partner.rotation),
              Math.cos(towardVisitor - partner.rotation),
            ),
          ),
        );
      }
      this.activeTravel = null;
      this.event(`${agent.name} đã đến ${agent.destination.label}.`, agent.id);
      this.publish();
    }
  }
  finishConversation(agent) {
    const partner = this.agents.find((other) => other.id === agent.partnerId);
    if (partner?.engagedBy === agent.id) partner.engagedBy = null;
    if (
      partner?.stage === "working" &&
      partner.currentTask === `Trao đổi với ${agent.name}`
    ) {
      partner.animation = workingAnimation(partner.id);
      partner.currentTask = "Mô phỏng làm việc tại bàn";
      partner.lookRotation = 0;
    }
  }
  move(agent, delta) {
    const point = agent.path[agent.pathIndex];
    if (!point) return;
    const length = distance(agent.position, point);
    const step = Math.min(length, delta * 1.05);
    if (length > 0.001) {
      const next = [
        agent.position[0] + ((point[0] - agent.position[0]) / length) * step,
        agent.position[1] + ((point[1] - agent.position[1]) / length) * step,
      ];
      if (
        this.agents.some(
          (other) =>
            other.id !== agent.id &&
            distance(other.position, next) < AGENT_RADIUS * 2 + 0.03,
        )
      )
        return;
      agent.rotation = Math.atan2(
        -(point[0] - agent.position[0]),
        -(point[1] - agent.position[1]),
      );
      agent.position = next;
      agent.distanceWalked += step;
    }
    if (length <= step + 0.001) {
      agent.pathIndex++;
      if (agent.pathIndex >= agent.path.length) {
        if (agent.stage === "returningSeat") {
          agent.stage = "turning";
          agent.animation = "idle";
          agent.rotation = agent.home.rotation;
          agent.phaseTime = 0;
        } else this.arrive(agent);
      }
    }
  }
  startWorkflow(title) {
    const cleanTitle = title.trim();
    if (!cleanTitle || this.workflow?.status === "running") return false;
    this.workflow = {
      title: cleanTitle,
      status: "running",
      step: -1,
      progress: 0,
      startedAt: this.time,
      phase: "Đợi đội ngũ trở về vị trí",
      enteredAt: null,
      token: null,
    };
    // Finish any routine trip without teleporting; reserve the office for this job.
    this.queue = [];
    for (const agent of this.agents)
      if (agent.stage !== "working") {
        agent.autoReturn = false;
        this.requestTravel(agent.id, "home", {
          autoReturn: false,
          internal: true,
        });
      }
    this.event(`Bắt đầu nhiệm vụ Demo: ${cleanTitle}.`, "ceo");
    this.publish();
    return true;
  }
  enterWorkflowPhase(index) {
    const previous = workflowPhases[this.workflow.step];
    for (const id of previous?.ids || [previous?.id]) {
      const agent = this.agents.find((item) => item.id === id);
      if (agent?.stage === "working" && !agent.engagedBy) {
        agent.animation = workingAnimation(agent.id);
        agent.currentTask = "Mô phỏng làm việc tại bàn";
      }
    }
    if (index >= workflowPhases.length) {
      Object.assign(this.workflow, {
        status: "completed",
        phase: "Mô phỏng hoàn tất",
        progress: 100,
      });
      this.nextTour = this.time + 12;
      this.event(`Nhiệm vụ Demo kết thúc: ${this.workflow.title}.`, "ceo");
      this.publish();
      return;
    }
    const phase = workflowPhases[index];
    Object.assign(this.workflow, {
      step: index,
      phase: phase.label,
      enteredAt: this.time,
      phaseElapsed: 0,
      token: `${this.workflow.startedAt}:${index}`,
      progress: Math.round((index / workflowPhases.length) * 100),
    });
    if (phase.target) {
      this.requestTravel(phase.id, phase.target, {
        workflowToken: this.workflow.token,
        purpose: phase.label,
        dwell: 3,
        autoReturn: true,
      });
    } else {
      for (const id of phase.ids || [phase.id]) {
        const agent = this.agents.find((item) => item.id === id);
        agent.animation = phase.animation;
        agent.currentTask = `Demo: ${phase.label} · ${this.workflow.title}`;
      }
    }
    this.event(`Demo · ${phase.label}.`, phase.id || phase.ids[0]);
    this.publish();
  }
  updateWorkflow(delta = 0) {
    if (this.workflow?.status !== "running") return;
    if (this.workflow.step < 0) {
      if (
        !this.activeTravel &&
        !this.queue.length &&
        this.agents.every((agent) => agent.stage === "working")
      )
        this.enterWorkflowPhase(0);
      return;
    }
    const phase = workflowPhases[this.workflow.step];
    const agent = this.agents.find((item) => item.id === phase.id);
    const phaseReady = (phase.ids || [phase.id]).every(
      (id) => !this.agents.find((item) => item.id === id).paused,
    );
    if (!phase.target && phaseReady) this.workflow.phaseElapsed += delta;
    const complete = phase.target
      ? agent.lastCompletedTrip === this.workflow.token
      : this.workflow.phaseElapsed >= phase.seconds;
    if (complete) this.enterWorkflowPhase(this.workflow.step + 1);
  }
  update(delta) {
    if (!this.running) return;
    const step = Math.max(0, Math.min(delta, 0.05)) * this.speed;
    this.time += step;
    if (
      this.autoplay &&
      this.workflow?.status !== "running" &&
      this.time >= this.nextTour &&
      this.queue.length < 2
    ) {
      const [id, target, purpose] =
        businessTours[this.tourIndex++ % businessTours.length];
      const agent = this.agents.find((item) => item.id === id);
      if (agent.stage === "working" && !agent.engagedBy)
        this.requestTravel(id, target, { purpose });
      this.nextTour = this.time + 20;
    }
    this.beginNextTravel();
    for (const agent of this.agents) {
      if (agent.paused) continue;
      agent.phaseTime += step;
      if (agent.stage === "standingUp") {
        agent.seated = Math.max(0, 1 - agent.phaseTime / 0.85);
        agent.chairOffset = (1 - agent.seated) * 0.35;
        if (agent.phaseTime >= 0.85) {
          agent.stage = "walking";
          agent.animation = "walking";
          this.publish();
        }
      } else if (agent.stage === "walking" || agent.stage === "returningSeat")
        this.move(agent, step);
      else if (agent.stage === "turning" && agent.phaseTime > 0.35) {
        agent.stage = "sittingDown";
        agent.animation = "sittingDown";
        agent.phaseTime = 0;
        this.publish();
      } else if (agent.stage === "sittingDown") {
        agent.seated = Math.min(1, agent.phaseTime / 0.85);
        agent.chairOffset = (1 - agent.seated) * 0.35;
        agent.position[0] =
          agent.home.stand[0] +
          (agent.home.seat[0] - agent.home.stand[0]) * agent.seated;
        agent.position[1] =
          agent.home.stand[1] +
          (agent.home.seat[1] - agent.home.stand[1]) * agent.seated;
        if (agent.seated === 1) {
          agent.stage = "working";
          agent.animation = workingAnimation(agent.id);
          agent.currentTask = "Mô phỏng làm việc tại bàn";
          agent.destination = null;
          agent.lastCompletedTrip = agent.tripToken;
          agent.tripToken = null;
          this.activeTravel = null;
          this.event(`${agent.name} trở lại bàn làm việc.`, agent.id);
          this.publish();
        }
      } else if (agent.stage === "visiting" && agent.autoReturn) {
        agent.dwell -= step;
        if (
          agent.dwell <= 0 &&
          !this.queue.some((request) => request.id === agent.id)
        ) {
          this.finishConversation(agent);
          agent.autoReturn = false;
          this.requestTravel(agent.id, "home", {
            autoReturn: false,
            internal: true,
            workflowToken: agent.tripToken,
          });
        }
      }
    }
    this.updateWorkflow(step);
    if (Math.floor(this.time * 3) !== Math.floor((this.time - step) * 3))
      this.publish();
  }
}
