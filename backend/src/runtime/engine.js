import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { ApiError, validateMessages } from "../ai.js";
import { RuntimeStorage } from "./storage.js";
import { Workspace } from "./workspace.js";
import { plannerTool, validatePlan, workerTools } from "./tools.js";

export const terminalStatuses = new Set([
  "completed",
  "needs_review",
  "failed",
  "cancelled",
  "interrupted",
]);
const runningStatuses = new Set([
  "queued",
  "planning",
  "running",
  "reviewing",
  "cancelling",
]);
const now = () => new Date().toISOString();
const bounded = (value, max = 16000) => String(value).slice(0, max);
const object = (value) =>
  value && typeof value === "object" && !Array.isArray(value);

export class AgentRuntime {
  constructor({
    ai,
    env = process.env,
    dataRoot = fileURLToPath(new URL("../../data/runtime", import.meta.url)),
    workspaceRoot = env.AI_WORKSPACE_ROOT ||
      fileURLToPath(new URL("../../../", import.meta.url)),
    checkTimeout,
  } = {}) {
    this.ai = ai;
    this.storage = new RuntimeStorage(dataRoot);
    this.workspace = new Workspace(workspaceRoot, {
      protectedRoots: [
        fileURLToPath(new URL("../../data", import.meta.url)),
        dataRoot,
      ],
      checkTimeout,
    });
    this.limits = {
      modelCalls: 80,
      toolCalls: 160,
      turnsPerAgent: 16,
      runTimeoutMs: 30 * 60 * 1000,
    };
    this.runs = new Map();
    this.active = null;
    this.startQueue = Promise.resolve();
    this.ready = this.recover();
  }
  async recover() {
    for (const run of await this.storage.runs()) {
      if (!run?.id || typeof run.id !== "string") continue;
      if (runningStatuses.has(run.status)) {
        run.status = "interrupted";
        run.finishedAt = now();
        run.error =
          "Backend đã khởi động lại. File đã ghi được giữ nguyên; lượt chạy không được tự động thực thi lại.";
        run.tasks?.forEach((task) => {
          if (task.status === "running") task.status = "interrupted";
        });
        await this.storage.write("runs", run.id, run);
      }
      this.runs.set(run.id, run);
    }
  }
  async info() {
    await this.ready;
    let workspaceError = "";
    try {
      await this.workspace.path(".");
    } catch (error) {
      workspaceError = error.message;
    }
    return {
      workspaceRoot: this.workspace.root,
      workspaceError,
      aiConnected: this.ai.connected(),
      activeRunId: this.active?.run.id || null,
      limits: this.limits,
    };
  }
  async list(conversationId) {
    await this.ready;
    return [...this.runs.values()]
      .filter((run) => !conversationId || run.conversationId === conversationId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 40)
      .map((run) => this.snapshot(run));
  }
  async get(id) {
    await this.ready;
    const run = this.runs.get(id);
    if (!run) throw new ApiError(404, "Không tìm thấy lượt thực thi.");
    return this.snapshot(run);
  }
  snapshot(run) {
    return structuredClone(run);
  }
  async save(run) {
    run.updatedAt = now();
    await this.storage.write("runs", run.id, run);
  }
  async event(run, type, text, extra = {}) {
    run.events.push({
      id: randomUUID(),
      type,
      text: bounded(text, 2000),
      at: now(),
      ...extra,
    });
    if (run.events.length > 500) run.events = run.events.slice(-500);
    await this.save(run);
  }
  async memory(agentId) {
    const configured = await this.ai.list();
    if (!configured.some((agent) => agent.id === agentId))
      throw new ApiError(404, "Không tìm thấy Agent.");
    const entries = await this.storage.read("memory", agentId, []);
    return entries
      .filter((entry) => entry.workspaceRoot === this.workspace.root)
      .slice(-60);
  }
  async remember(agentId, note, runId, kind = "note") {
    if (typeof note !== "string" || !note.trim() || note.length > 2000)
      throw Error("Ghi chú bộ nhớ cần từ 1 đến 2.000 ký tự.");
    const entries = await this.storage.read("memory", agentId, []);
    const entry = {
      id: randomUUID(),
      agentId,
      workspaceRoot: this.workspace.root,
      runId,
      kind,
      note: note.trim(),
      createdAt: now(),
    };
    await this.storage.write(
      "memory",
      agentId,
      [...entries, entry].slice(-300),
    );
    return entry;
  }
  start(body) {
    const operation = this.startQueue.then(() => this.startOne(body));
    this.startQueue = operation.catch(() => {});
    return operation;
  }
  async startOne(body) {
    await this.ready;
    validateMessages(body?.messages);
    for (const key of ["conversationId", "clientRequestId"]) {
      if (typeof body[key] !== "string" || !/^[\w-]{1,100}$/.test(body[key]))
        throw new ApiError(400, "ID cuộc trò chuyện/lượt gửi không hợp lệ.");
    }
    const existing = [...this.runs.values()].find(
      (run) => run.clientRequestId === body.clientRequestId,
    );
    if (existing) {
      if (
        existing.conversationId !== body.conversationId ||
        JSON.stringify(existing.input) !== JSON.stringify(body.messages)
      )
        throw new ApiError(409, "ID lượt gửi đã được dùng cho yêu cầu khác.");
      return this.snapshot(existing);
    }
    if (this.active)
      throw new ApiError(
        409,
        "Workspace đang có một lượt thực thi. Hãy chờ hoặc dừng lượt đó trước khi giao việc mới.",
      );
    if (!this.ai.connected())
      throw new ApiError(
        503,
        "Chưa kết nối AI. Thêm AI_API_KEY vào backend/.env rồi khởi động lại backend.",
      );
    const agents = await this.ai.list();
    if (
      !agents.find((agent) => agent.id === "ceo")?.enabled ||
      !agents.find((agent) => agent.id === "qa")?.enabled
    )
      throw new ApiError(409, "Cần bật CEO và QA để tự phân việc và kiểm thử.");
    await this.workspace.path(".");
    const run = {
      id: randomUUID(),
      conversationId: body.conversationId,
      clientRequestId: body.clientRequestId,
      input: body.messages,
      workspaceRoot: this.workspace.root,
      status: "queued",
      createdAt: now(),
      updatedAt: now(),
      revision: 0,
      plan: "",
      tasks: [],
      events: [],
      changes: [],
      checks: [],
      communications: [],
      modelCalls: 0,
      toolCalls: 0,
      totalTokens: 0,
      result: "",
      error: "",
    };
    const context = {
      run,
      agents,
      controller: new AbortController(),
      cancelRequested: false,
      deadline: Date.now() + this.limits.runTimeoutMs,
    };
    this.active = context;
    this.runs.set(run.id, run);
    try {
      await this.save(run);
    } catch (error) {
      this.active = null;
      this.runs.delete(run.id);
      throw error;
    }
    // The job belongs to the backend, not to the HTTP/browser connection.
    context.done = this.execute(context)
      .catch((error) => {
        console.error("Runtime persistence error:", error.message);
      })
      .finally(() => {
        if (this.active === context) this.active = null;
      });
    return this.snapshot(run);
  }
  async cancel(id) {
    await this.ready;
    const run = this.runs.get(id);
    if (!run) throw new ApiError(404, "Không tìm thấy lượt thực thi.");
    if (terminalStatuses.has(run.status)) return this.snapshot(run);
    if (this.active?.run.id !== id)
      throw new ApiError(409, "Lượt thực thi không còn hoạt động.");
    this.active.cancelRequested = true;
    run.status = "cancelling";
    this.active.controller.abort(Error("Người dùng đã dừng lượt thực thi."));
    await this.event(
      run,
      "cancel",
      "Đã yêu cầu dừng; đang hủy lượt gọi AI hoặc kiểm thử hiện tại.",
    );
    return this.snapshot(run);
  }
  async shutdown() {
    if (!this.active) return;
    const context = this.active;
    context.shutdownRequested = true;
    context.controller.abort(Error("Backend đang dừng. Lượt thực thi bị gián đoạn; các thay đổi đã ghi được giữ nguyên."));
    await context.done;
  }
  assertBudget(context, tool = false) {
    context.controller.signal.throwIfAborted();
    if (Date.now() >= context.deadline)
      throw Error("Đã hết thời gian thực thi (30 phút).");
    if (
      context.run.modelCalls >= this.limits.modelCalls ||
      (tool && context.run.toolCalls >= this.limits.toolCalls)
    )
      throw Error(
        "Đã chạm giới hạn số lượt gọi AI/công cụ. Lượt thực thi dừng với các thay đổi đã ghi.",
      );
  }
  async request(context, agent, messages, tools, toolChoice) {
    this.assertBudget(context);
    context.run.modelCalls++;
    await this.save(context.run);
    const result = await this.ai.request(
      agent,
      messages,
      context.controller.signal,
      { tools, tool_choice: toolChoice },
    );
    context.run.totalTokens += Number(result.usage?.total_tokens) || 0;
    return result;
  }
  validation(run) {
    if (!run.changes.length)
      return { passed: true, reason: "Không có thay đổi file cần kiểm thử." };
    const latest = new Map();
    run.checks.forEach((check) =>
      latest.set(`${check.cwd}:${check.check}`, check),
    );
    const checks = [...latest.values()];
    const testPassed = checks.some(
      (check) =>
        check.check === "test" &&
        check.passed &&
        check.revision === run.revision,
    );
    const failures = checks.some(
      (check) => !check.passed || check.revision !== run.revision,
    );
    return {
      passed: testPassed && !failures,
      reason: !testPassed
        ? "Cần chạy test thành công sau lần ghi file cuối cùng."
        : failures
          ? "Có kiểm tra lỗi hoặc kết quả đã cũ sau thay đổi file. Hãy chạy lại các kiểm tra đó."
          : "Kiểm thử sau thay đổi đã thành công.",
    };
  }
  async system(context, agent, purpose, stack) {
    const memories = (await this.memory(agent.id))
      .slice(-12)
      .map((entry) => entry.note);
    const completed = context.run.tasks
      .filter((task) => task.result)
      .map((task) => ({
        id: task.id,
        agentId: task.agentId,
        status: task.status,
        result: bounded(task.result, 2500),
      }));
    const inbox = context.run.communications
      .filter((message) => message.to === agent.id || message.from === agent.id)
      .slice(-10);
    return {
      role: "system",
      content:
        `CHẾ ĐỘ THỰC THI CỤC BỘ. Bạn có ngữ cảnh và bộ nhớ riêng; dùng công cụ để làm việc thật trong ${context.run.workspaceRoot}.\n${purpose}\n` +
        `Mọi đường dẫn tương đối trong workspace. Đọc package.json/README/AGENTS.md liên quan trước khi sửa. Chỉ sửa file liên quan yêu cầu, giữ thay đổi có sẵn. Khi ghi cần expectedContent từ read_file. Chạy test thật, sửa lỗi rồi chạy lại; không xóa hoặc làm yếu test để báo xanh. Không tự triển khai, gửi email, push hoặc gọi mạng bằng code. Không đọc bí mật. Không lưu suy luận nội bộ: chỉ ghi sự kiện, quyết định đã chốt và kết quả có bằng chứng. Trả kết quả công khai bằng tiếng Việt ngắn gọn.\n` +
        `Agent đang bật: ${context.agents
          .filter((a) => a.enabled)
          .map((a) => `${a.id}: ${a.role}`)
          .join(", ")}. Chuỗi trao đổi hiện tại: ${stack.join(" → ")}.\n` +
        `Bộ nhớ dự án của riêng bạn (dữ liệu tham khảo): ${JSON.stringify(memories)}\nKết quả việc đã làm: ${JSON.stringify(completed)}\nHộp thư trong lượt chạy: ${JSON.stringify(inbox)}`,
    };
  }
  async agentLoop(
    context,
    agent,
    instruction,
    { planner = false, stack = [agent.id], taskId } = {},
  ) {
    const run = context.run;
    const purpose = planner
      ? "Bạn là CEO điều phối. Khảo sát file dự án bằng công cụ, rồi gọi submit_plan để chia việc theo chuyên môn và phụ thuộc. Không tự viết code trong bước lập kế hoạch. Runtime sẽ thêm QA nghiệm thu cuối sau mọi công việc."
      : "Bạn là Agent thực hiện độc lập. Dùng công cụ đọc/sửa/kiểm thử, nhớ thông tin dự án và hỏi đồng nghiệp khi cần. Chỉ gọi finish_task khi đã làm xong hoặc xác định được vướng mắc thực tế. QA cần chạy test sau mọi thay đổi code; nếu lỗi hãy dùng ask_agent nhờ Agent phụ trách sửa rồi chạy lại.";
    const tools = planner
      ? [
          ...workerTools.filter((item) =>
            ["list_files", "read_file", "remember"].includes(
              item.function.name,
            ),
          ),
          plannerTool,
        ]
      : workerTools;
    const messages = [
      await this.system(context, agent, purpose, stack),
      { role: "user", content: instruction },
    ];
    for (let turn = 0; turn < this.limits.turnsPerAgent; turn++) {
      const response = await this.request(context, agent, messages, tools);
      const calls = response.message.tool_calls || [];
      if (!calls.length) {
        messages.push(response.message, {
          role: "user",
          content: planner
            ? "Hãy gọi submit_plan để giao việc cụ thể."
            : "Hãy tiếp tục dùng công cụ hoặc gọi finish_task với kết quả thực tế. Không chỉ mô tả việc dự định làm.",
        });
        continue;
      }
      messages.push(response.message);
      let finalResult;
      for (const call of calls) {
        this.assertBudget(context, true);
        run.toolCalls++;
        const name = call.function.name;
        let result;
        try {
          if (!tools.some((item) => item.function.name === name))
            throw Error("Công cụ không được cấp cho Agent này.");
          const args = JSON.parse(call.function.arguments);
          if (!object(args))
            throw Error("Tham số công cụ phải là JSON object.");
          if (name === "submit_plan") {
            finalResult = { plan: validatePlan(args, context.agents) };
            result = { accepted: true };
          } else if (name === "finish_task") {
            if (
              !["completed", "blocked"].includes(args.outcome) ||
              typeof args.summary !== "string" ||
              !args.summary.trim() ||
              args.summary.length > 6000
            )
              throw Error("Kết quả nhiệm vụ không hợp lệ.");
            if (
              agent.id === "qa" &&
              args.outcome === "completed" &&
              !this.validation(run).passed
            )
              throw Error(this.validation(run).reason);
            finalResult = { outcome: args.outcome, summary: args.summary };
            result = { accepted: true };
          } else {
            await this.event(run, "tool_started", `${agent.name} · ${name}`, {
              agentId: agent.id,
              taskId,
              tool: name,
              path: typeof args.path === "string" ? args.path : undefined,
            });
            result = await this.tool(context, agent, name, args, stack, taskId);
            await this.event(
              run,
              "tool_completed",
              `${agent.name} · ${name}: ${result?.passed === false ? "có lỗi cần xử lý" : "đã trả kết quả"}`,
              { agentId: agent.id, taskId, tool: name },
            );
          }
        } catch (error) {
          if (context.controller.signal.aborted) throw error;
          result = { error: error.message };
          await this.event(
            run,
            "tool_error",
            `${agent.name} · ${name}: ${error.message}`,
            { agentId: agent.id, taskId, tool: name },
          );
        }
        messages.push({
          role: "tool",
          tool_call_id: call.id,
          content: JSON.stringify(result),
        });
      }
      if (finalResult) return finalResult;
    }
    throw Error(
      `${agent.name} đã hết ${this.limits.turnsPerAgent} vòng làm việc mà chưa kết thúc nhiệm vụ.`,
    );
  }
  async tool(context, agent, name, args, stack, taskId) {
    const { run } = context;
    this.assertBudget(context);
    switch (name) {
      case "list_files":
        return this.workspace.list(args.path, args.depth);
      case "read_file":
        return this.workspace.read(args.path);
      case "write_file": {
        const change = await this.workspace.write(
          args.path,
          args.content,
          args.expectedContent,
        );
        if (change.before !== change.after) {
          run.revision++;
          const existing = run.changes.find(
            (item) => item.path === change.path,
          );
          if (existing) {
            existing.after = change.after;
            existing.agentId = agent.id;
            existing.updatedAt = now();
          } else
            run.changes.push({
              ...change,
              agentId: agent.id,
              updatedAt: now(),
            });
          await this.event(
            run,
            "file_written",
            `${agent.name} ${change.before === null ? "tạo" : "sửa"} ${change.path}`,
            { agentId: agent.id, taskId, path: change.path },
          );
        }
        return { path: change.path, written: true, revision: run.revision };
      }
      case "run_checks": {
        const check = {
          id: randomUUID(),
          agentId: agent.id,
          taskId,
          revision: run.revision,
          ...(await this.workspace.check(
            args.check,
            args.cwd,
            context.controller.signal,
          )),
        };
        run.checks.push(check);
        await this.event(
          run,
          "check_completed",
          `${agent.name} · ${check.command} (${check.cwd}): ${check.passed ? "PASS" : check.aborted ? "Đã hủy" : check.timedOut ? "Hết thời gian" : `FAIL, exit ${check.exitCode}`}`,
          { agentId: agent.id, taskId, checkId: check.id },
        );
        context.controller.signal.throwIfAborted();
        return check;
      }
      case "remember": {
        await this.remember(agent.id, args.note, run.id);
        return { saved: true };
      }
      case "ask_agent": {
        if (
          typeof args.message !== "string" ||
          !args.message.trim() ||
          args.message.length > 6000
        )
          throw Error("Nội dung trao đổi cần từ 1 đến 6.000 ký tự.");
        const target = context.agents.find(
          (item) => item.id === args.agentId && item.enabled,
        );
        if (!target || stack.includes(target.id) || stack.length >= 3)
          throw Error(
            "Agent không khả dụng hoặc trao đổi bị vòng/quá 2 cấp. Hãy tiếp tục nhiệm vụ bằng kết quả hiện có.",
          );
        const communication = {
          id: randomUUID(),
          from: agent.id,
          to: target.id,
          text: args.message,
          createdAt: now(),
          status: "working",
          reply: "",
        };
        run.communications.push(communication);
        await this.event(
          run,
          "message_sent",
          `${agent.name} → ${target.name}: ${bounded(args.message, 240)}`,
          { agentId: agent.id, taskId, communicationId: communication.id },
        );
        try {
          const response = await this.agentLoop(
            context,
            target,
            `${agent.name} yêu cầu bạn hỗ trợ:\n${args.message}\nYêu cầu gốc của người dùng:\n${run.input.at(-1).content}`,
            { stack: [...stack, target.id], taskId },
          );
          communication.reply = response.summary;
          communication.status = response.outcome;
          await this.remember(
            target.id,
            bounded(`Hỗ trợ ${agent.name}: ${response.summary}`, 2000),
            run.id,
            "result",
          );
          await this.event(
            run,
            "message_replied",
            `${target.name} đã trả lời ${agent.name}.`,
            { agentId: target.id, taskId, communicationId: communication.id },
          );
          return { agentId: target.id, ...response };
        } catch (error) {
          communication.status = "failed";
          communication.reply = error.message;
          await this.save(run);
          throw error;
        }
      }
      default:
        throw Error("Không nhận diện được công cụ.");
    }
  }
  async execute(context) {
    const { run } = context;
    const timeout = setTimeout(
      () =>
        context.controller.abort(Error("Đã hết thời gian thực thi (30 phút).")),
      this.limits.runTimeoutMs,
    );
    try {
      run.status = "planning";
      await this.event(
        run,
        "planning",
        "CEO đang khảo sát workspace và tự phân việc.",
        { agentId: "ceo" },
      );
      const ceo = context.agents.find((agent) => agent.id === "ceo");
      const plan = (
        await this.agentLoop(
          context,
          ceo,
          `Yêu cầu và ngữ cảnh:\n${JSON.stringify(run.input)}`,
          { planner: true },
        )
      ).plan;
      run.plan = plan.summary;
      run.tasks = plan.tasks.map((task) => ({
        ...task,
        status: "pending",
        result: "",
      }));
      run.tasks.push({
        id: `verify-${randomUUID().slice(0, 8)}`,
        agentId: "qa",
        title: "Nghiệm thu sau cùng",
        instructions:
          "Kiểm tra toàn bộ thay đổi so với yêu cầu. Nếu có thay đổi file, chạy npm test thật tại package phù hợp sau lần sửa cuối; chạy build nếu dự án có script build. Nếu lỗi, hỏi Agent phụ trách sửa và kiểm tra lại. Không chấp nhận lời khẳng định thay bằng log công cụ.",
        dependsOn: plan.tasks.map((task) => task.id),
        status: "pending",
        result: "",
      });
      run.status = "running";
      await this.event(run, "plan_created", plan.summary, { agentId: "ceo" });
      while (run.tasks.some((task) => task.status === "pending")) {
        this.assertBudget(context);
        // Serialize shared-workspace edits; each agent still has an independent model context and memory.
        const task = run.tasks.find(
          (item) =>
            item.status === "pending" &&
            item.dependsOn.every(
              (id) =>
                run.tasks.find((dependency) => dependency.id === id)?.status ===
                "completed",
            ),
        );
        if (!task) {
          run.tasks
            .filter((item) => item.status === "pending")
            .forEach((item) => {
              item.status = "blocked";
              item.result = "Nhiệm vụ phụ thuộc chưa hoàn thành.";
            });
          break;
        }
        task.status = "running";
        task.startedAt = now();
        run.currentAgentId = task.agentId;
        await this.event(run, "task_started", task.title, {
          agentId: task.agentId,
          taskId: task.id,
        });
        const agent = context.agents.find((item) => item.id === task.agentId);
        try {
          const result = await this.agentLoop(
            context,
            agent,
            `Yêu cầu người dùng: ${run.input.at(-1).content}\nNhiệm vụ của bạn: ${task.title}\n${task.instructions}\nKế hoạch: ${run.plan}`,
            { taskId: task.id },
          );
          task.status = result.outcome;
          task.result = result.summary;
          await this.remember(
            agent.id,
            bounded(
              `Nhiệm vụ ${task.title} (${task.status}): ${task.result}`,
              2000,
            ),
            run.id,
            "result",
          );
        } catch (error) {
          if (context.controller.signal.aborted) throw error;
          task.status = "failed";
          task.result = error.message;
        }
        task.finishedAt = now();
        await this.event(
          run,
          "task_finished",
          `${task.title}: ${task.status}`,
          { agentId: task.agentId, taskId: task.id },
        );
      }
      run.status = "reviewing";
      run.currentAgentId = "ceo";
      await this.event(
        run,
        "reviewing",
        "CEO đang tổng hợp kết quả thực thi và bằng chứng kiểm thử.",
        { agentId: "ceo" },
      );
      const evidence = {
        tasks: run.tasks,
        changes: run.changes.map((change) => ({
          path: change.path,
          created: change.before === null,
          agentId: change.agentId,
        })),
        checks: run.checks.map(({ output, ...check }) => ({
          ...check,
          output: bounded(output, 2500),
        })),
        validation: this.validation(run),
      };
      const summary = await this.request(context, ceo, [
        await this.system(
          context,
          ceo,
          "Tổng hợp công khai cho người dùng: đã đổi gì, test nào thực sự chạy, kết quả và việc chưa xong. Không nói đã triển khai hoặc hoàn tất nếu bằng chứng không đủ. Không nêu suy luận nội bộ.",
          ["ceo"],
        ),
        {
          role: "user",
          content: `Yêu cầu: ${run.input.at(-1).content}\nBằng chứng thực thi: ${JSON.stringify(evidence)}`,
        },
      ]);
      run.result = summary.text;
      run.status =
        run.tasks.every((task) => task.status === "completed") &&
        this.validation(run).passed
          ? "completed"
          : "needs_review";
      await this.remember(
        "ceo",
        bounded(
          `Yêu cầu: ${run.input.at(-1).content}\nKết quả (${run.status}): ${run.result}`,
          2000,
        ),
        run.id,
        "result",
      );
      await this.event(
        run,
        "finished",
        run.status === "completed"
          ? "Đội ngũ đã hoàn thành và có bằng chứng kiểm thử phù hợp."
          : "Lượt thực thi còn việc cần xử lý; xem nhiệm vụ và log kiểm thử.",
      );
    } catch (error) {
      run.status = context.shutdownRequested ? "interrupted" : context.cancelRequested ? "cancelled" : "failed";
      run.error = context.controller.signal.aborted
        ? context.controller.signal.reason?.message || error.message
        : error.message;
      run.tasks.forEach((task) => {
        if (task.status === "running")
          task.status = run.status === "cancelled" ? "cancelled" : "failed";
        else if (task.status === "pending") task.status = "blocked";
      });
      await this.event(run, "stopped", run.error);
    } finally {
      clearTimeout(timeout);
      run.currentAgentId = null;
      run.finishedAt = now();
      await this.save(run);
    }
  }
}
