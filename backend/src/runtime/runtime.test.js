import { test } from "node:test";
import assert from "node:assert/strict";
import {
  mkdtemp,
  mkdir,
  readFile,
  writeFile,
  rm,
  symlink,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createAI } from "../ai.js";
import { createApp } from "../app.js";
import { AgentRuntime, terminalStatuses } from "./engine.js";
import { Workspace } from "./workspace.js";
import { RuntimeStorage } from "./storage.js";
import { validatePlan } from "./tools.js";

const textResponse = (text) => ({
  ok: true,
  json: async () => ({
    choices: [
      { message: { role: "assistant", content: text }, finish_reason: "stop" },
    ],
    usage: { total_tokens: 10 },
  }),
});
const callResponse = (name, args) => ({
  ok: true,
  json: async () => ({
    choices: [
      {
        message: {
          role: "assistant",
          content: null,
          tool_calls: [
            {
              id: `call-${Math.random()}`,
              type: "function",
              function: { name, arguments: JSON.stringify(args) },
            },
          ],
        },
        finish_reason: "tool_calls",
      },
    ],
    usage: { total_tokens: 10 },
  }),
});
const input = {
  conversationId: "test-conversation",
  clientRequestId: "test-message",
  messages: [{ role: "user", content: "Sửa hàm cộng và kiểm thử." }],
};
const makeTask = (id = "implement", agentId = "frontend", dependsOn = []) => ({
  id,
  agentId,
  title: "Sửa hàm cộng",
  instructions: "Sửa sum.cjs và kiểm tra bằng test hiện có.",
  dependsOn,
});
const plan = {
  summary: "Frontend sửa hàm cộng; QA kiểm thử sau thay đổi.",
  tasks: [makeTask()],
};

async function setup(
  t,
  fetchImpl = async () => textResponse("Kết quả"),
  options = {},
) {
  const dir = await mkdtemp(join(tmpdir(), "agent-runtime-test-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const workspaceRoot = join(dir, "project");
  await mkdir(workspaceRoot);
  const ai = createAI({
    env: { AI_API_KEY: "fixture-key" },
    configPath: join(dir, "agents.json"),
    fetchImpl,
  });
  for (const agent of await ai.list())
    await ai.update(agent.id, {
      model: agent.id,
      instructions: `Vai trò ${agent.id}`,
      enabled: true,
    });
  const dataRoot = join(dir, "state");
  const runtime = new AgentRuntime({ ai, workspaceRoot, dataRoot, ...options });
  return { dir, workspaceRoot, dataRoot, ai, runtime };
}
async function finish(runtime, id) {
  const active = runtime.active;
  if (active?.run.id === id) await active.done;
  const run = await runtime.get(id);
  assert(
    terminalStatuses.has(run.status),
    `Expected terminal run, got ${run.status}`,
  );
  return run;
}

test(
  "CEO delegates; real file edits, failing test, agent conversation, repair, successful tests and durable memory",
  { timeout: 30000 },
  async (t) => {
    const original = "module.exports = (a, b) => 0;\n";
    const buggy = "module.exports = (a, b) => a - b;\n";
    const fixed = "module.exports = (a, b) => a + b;\n";
    const scripts = {
      ceo: [
        ["list_files", { path: ".", depth: 1 }],
        ["read_file", { path: "package.json" }],
        ["submit_plan", plan],
      ],
      frontend: [
        ["read_file", { path: "sum.cjs" }],
        [
          "write_file",
          { path: "sum.cjs", content: buggy, expectedContent: original },
        ],
        ["remember", { note: "Dự án dùng CommonJS và node --test." }],
        [
          "finish_task",
          { outcome: "completed", summary: "Đã sửa sum.cjs; chờ QA kiểm tra." },
        ],
        ["read_file", { path: "sum.cjs" }],
        [
          "write_file",
          { path: "sum.cjs", content: fixed, expectedContent: buggy },
        ],
        [
          "finish_task",
          {
            outcome: "completed",
            summary: "Đã sửa phép trừ thành phép cộng theo lỗi QA gửi.",
          },
        ],
      ],
      qa: [
        ["run_checks", { check: "test", cwd: "." }],
        [
          "ask_agent",
          {
            agentId: "frontend",
            message:
              "Test sum(2,3) thất bại. Sửa sum.cjs thành phép cộng rồi báo lại.",
          },
        ],
        ["run_checks", { check: "test", cwd: "." }],
        ["run_checks", { check: "build", cwd: "." }],
        [
          "finish_task",
          {
            outcome: "completed",
            summary:
              "Đã chạy npm test và npm run build thành công sau bản sửa cuối.",
          },
        ],
      ],
    };
    const contexts = [];
    const { runtime, workspaceRoot, dataRoot, ai } = await setup(
      t,
      async (_url, options) => {
        const body = JSON.parse(options.body);
        contexts.push(body);
        if (!body.tools)
          return textResponse(
            "Đã sửa sum.cjs. QA phát hiện lỗi, Frontend sửa lại; test và build đều PASS.",
          );
        const next = scripts[body.model]?.shift();
        assert(next, `Unexpected model invocation ${body.model}`);
        return callResponse(...next);
      },
    );
    await writeFile(
      join(workspaceRoot, "package.json"),
      JSON.stringify({
        scripts: {
          test: "node --test sum.test.cjs",
          build: "node --check sum.cjs",
        },
      }),
    );
    await writeFile(join(workspaceRoot, "sum.cjs"), original);
    await writeFile(
      join(workspaceRoot, "sum.test.cjs"),
      "const { test } = require('node:test'); const assert = require('node:assert/strict'); const sum = require('./sum.cjs'); test('adds', () => assert.equal(sum(2,3),5));\n",
    );
    const started = await runtime.start(input);
    const duplicate = await runtime.start(input);
    assert.equal(duplicate.id, started.id);
    const run = await finish(runtime, started.id);
    assert.equal(
      run.status,
      "completed",
      JSON.stringify({ error: run.error, tasks: run.tasks }),
    );
    assert.equal(await readFile(join(workspaceRoot, "sum.cjs"), "utf8"), fixed);
    assert.equal(run.changes.length, 1);
    assert.equal(run.changes[0].before, original);
    assert.equal(run.changes[0].after, fixed);
    assert.deepEqual(
      run.checks.map((check) => check.passed),
      [false, true, true],
    );
    assert.equal(run.checks[0].exitCode, 1);
    assert.equal(run.checks[1].exitCode, 0);
    assert(run.checks[0].output.includes("adds"));
    assert.equal(run.communications[0].from, "qa");
    assert.equal(run.communications[0].to, "frontend");
    assert(run.communications[0].reply.includes("phép cộng"));
    const restored = new AgentRuntime({ ai, workspaceRoot, dataRoot });
    assert.equal((await restored.get(run.id)).status, "completed");
    const memory = await restored.memory("frontend");
    assert(memory.some((entry) => entry.note.includes("CommonJS")));
    assert(
      (await restored.memory("qa")).every((entry) => entry.agentId === "qa"),
    );
    assert(!JSON.stringify(await restored.list()).includes("fixture-key"));
    const frontendContexts = contexts.filter(
      (body) => body.model === "frontend",
    );
    assert(
      frontendContexts
        .at(-1)
        .messages.some((message) => message.content?.includes("CommonJS")),
    );
  },
);

test(
  "reject path traversal, secrets, symlinks, protected runtime state, stale writes; actual test timeout and cancellation",
  { timeout: 15000 },
  async (t) => {
    const { dir, workspaceRoot } = await setup(t);
    const workspace = new Workspace(workspaceRoot, {
      protectedRoots: [join(workspaceRoot, "state")],
      checkTimeout: 250,
    });
    await mkdir(join(workspaceRoot, "state"));
    await writeFile(
      join(workspaceRoot, "package.json"),
      JSON.stringify({
        scripts: { test: 'node -e "setTimeout(()=>{},10000)"' },
      }),
    );
    for (const path of [
      "../outside.js",
      ".env",
      ".git/config",
      "state/runs.json",
      "C:\\Windows\\win.ini",
    ])
      await assert.rejects(workspace.read(path));
    await symlink(
      dir,
      join(workspaceRoot, "link"),
      process.platform === "win32" ? "junction" : "dir",
    );
    await assert.rejects(workspace.read("link/anything.txt"));
    await workspace.write("new.js", "hello", null);
    await assert.rejects(
      workspace.write("new.js", "overwrite", null),
      /đã thay đổi|đã tồn tại/,
    );
    await assert.rejects(
      workspace.write("new.js", "overwrite", "old"),
      /Đọc lại|đổi/,
    );
    await assert.rejects(workspace.check("install"), /Chỉ chạy/);
    const timedOut = await workspace.check("test", ".");
    assert.equal(timedOut.timedOut, true);
    assert.equal(timedOut.passed, false);
    const controller = new AbortController();
    const pending = workspace.check("test", ".", controller.signal);
    const cancelledAt = Date.now();
    setTimeout(() => controller.abort(), 80);
    const aborted = await pending;
    assert.equal(aborted.aborted, true);
    assert.equal(aborted.passed, false);
    assert(
      Date.now() - cancelledAt < 5000,
      "Cancellation should terminate the test tree promptly",
    );
  },
);

test("plan validates agent identities and rejects cycles", async (t) => {
  const { ai } = await setup(t);
  const agents = await ai.list();
  assert.equal(validatePlan(plan, agents).tasks[0].agentId, "frontend");
  assert.throws(() =>
    validatePlan({ ...plan, tasks: [makeTask("a", "fake")] }, agents),
  );
  assert.throws(
    () =>
      validatePlan(
        {
          ...plan,
          tasks: [makeTask("a", "frontend", ["b"]), makeTask("b", "qa", ["a"])],
        },
        agents,
      ),
    /vòng/,
  );
  assert.throws(
    () =>
      validatePlan({ ...plan, tasks: [makeTask("a"), makeTask("a")] }, agents),
    /trùng/,
  );
});

test("a model cannot claim completion without real tests after changes", async (t) => {
  let frontend = 0;
  const { runtime } = await setup(t, async (_url, options) => {
    const body = JSON.parse(options.body);
    if (!body.tools) return textResponse("Cần bổ sung kiểm thử.");
    if (body.model === "ceo") return callResponse("submit_plan", plan);
    if (body.model === "frontend")
      return frontend++ === 0
        ? callResponse("write_file", {
            path: "created.js",
            content: "export const x = 1;",
            expectedContent: null,
          })
        : callResponse("finish_task", {
            outcome: "completed",
            summary: "Đã tạo file.",
          });
    return callResponse("finish_task", {
      outcome: "completed",
      summary: "Test PASS (không có bằng chứng).",
    });
  });
  const run = await finish(runtime, (await runtime.start(input)).id);
  assert.equal(run.status, "needs_review");
  assert.equal(run.checks.length, 0);
  assert(
    run.events.some(
      (event) =>
        event.type === "tool_error" && event.text.includes("Cần chạy test"),
    ),
  );
});

test("cancellation aborts provider; shared workspace lock prevents a second job", async (t) => {
  let called;
  const startedCall = new Promise((resolve) => {
    called = resolve;
  });
  const { runtime } = await setup(
    t,
    async (_url, options) =>
      new Promise((_resolve, reject) => {
        called();
        options.signal.addEventListener(
          "abort",
          () => reject(Error("aborted")),
          { once: true },
        );
      }),
  );
  const first = await runtime.start(input);
  await startedCall;
  await assert.rejects(
    runtime.start({ ...input, clientRequestId: "another" }),
    (error) => error.status === 409,
  );
  await runtime.cancel(first.id);
  const run = await finish(runtime, first.id);
  assert.equal(run.status, "cancelled");
  assert.equal(run.changes.length, 0);
});

test("backend restart marks running jobs interrupted and does not execute them again", async (t) => {
  const { ai, workspaceRoot, dataRoot } = await setup(t, () =>
    assert.fail("Do not replay interrupted jobs"),
  );
  const store = new RuntimeStorage(dataRoot);
  await store.write("runs", "interrupted-run", {
    ...input,
    id: "interrupted-run",
    input: input.messages,
    status: "running",
    tasks: [{ status: "running" }],
    createdAt: new Date().toISOString(),
  });
  const runtime = new AgentRuntime({ ai, workspaceRoot, dataRoot });
  const run = await runtime.get("interrupted-run");
  assert.equal(run.status, "interrupted");
  assert.equal(run.tasks[0].status, "interrupted");
});

test("model call and tool call budgets stop an unbounded loop", async (t) => {
  const { runtime } = await setup(t, async () =>
    callResponse("list_files", { path: ".", depth: 0 }),
  );
  runtime.limits.modelCalls = 3;
  const run = await finish(runtime, (await runtime.start(input)).id);
  assert.equal(run.status, "failed");
  assert(run.modelCalls <= 3);
  assert.match(run.error, /giới hạn/);
});

test(
  "HTTP job API is asynchronous, survives disconnected clients and is idempotent",
  { timeout: 10000 },
  async (t) => {
    const { dir, workspaceRoot } = await setup(t);
    const queues = {
      ceo: [["submit_plan", plan]],
      frontend: [
        [
          "finish_task",
          { outcome: "completed", summary: "Không cần sửa file." },
        ],
      ],
      qa: [
        [
          "finish_task",
          { outcome: "completed", summary: "Không có file thay đổi." },
        ],
      ],
    };
    const app = createApp({
      env: { AI_API_KEY: "fixture-key" },
      configPath: join(dir, "agents.json"),
      runtimeOptions: { workspaceRoot, dataRoot: join(dir, "http-state") },
      fetchImpl: async (_url, options) => {
        const body = JSON.parse(options.body);
        await new Promise((resolve) => setTimeout(resolve, 30));
        return body.tools
          ? callResponse(...queues[body.model].shift())
          : textResponse("Đã hoàn thành yêu cầu.");
      },
    });
    const server = app.listen(0, "127.0.0.1");
    await new Promise((resolve) => server.once("listening", resolve));
    t.after(() => new Promise((resolve) => server.close(resolve)));
    const base = `http://127.0.0.1:${server.address().port}`;
    const response = await fetch(`${base}/api/runs`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    assert.equal(response.status, 202);
    const { run: started } = await response.json();
    assert(!terminalStatuses.has(started.status));
    let run;
    for (let i = 0; i < 80; i++) {
      run = (await (await fetch(`${base}/api/runs/${started.id}`)).json()).run;
      if (terminalStatuses.has(run.status)) break;
      await new Promise((resolve) => setTimeout(resolve, 20));
    }
    assert.equal(run.status, "completed", run.error);
    const duplicate = await (
      await fetch(`${base}/api/runs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      })
    ).json();
    assert.equal(duplicate.run.id, started.id);
    assert.equal(
      (
        await (
          await fetch(`${base}/api/runs?conversationId=test-conversation`)
        ).json()
      ).runs.length,
      1,
    );
    assert(
      (await (await fetch(`${base}/api/agents/frontend/memory`)).json()).entries
        .length > 0,
    );
    assert.equal((await fetch(`${base}/api/runs/missing`)).status, 404);
  },
);
