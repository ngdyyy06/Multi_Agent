import { chromium } from "@playwright/test";
import { mkdtemp, mkdir, writeFile, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";
import { createApp } from "../../backend/src/app.js";
import { agents } from "../src/features/departments/data.js";

// Real API, persistence, files and test processes; only the model is a fixture.
const directory = await mkdtemp(join(tmpdir(), "agent-office-browser-"));
const workspaceRoot = join(directory, "project");
const dataRoot = join(directory, "state");
const out = "../screenshots/autonomous-agents";
await mkdir(workspaceRoot);
await mkdir(out, { recursive: true });
const configPath = join(directory, "agents.json");
await writeFile(
  configPath,
  JSON.stringify(
    Object.fromEntries(
      agents.map((agent) => [
        agent.id,
        {
          model: agent.id,
          enabled: true,
          instructions: `Bạn là ${agent.name}.`,
        },
      ]),
    ),
  ),
);
const original = "module.exports = (a, b) => 0;\n";
const buggy = "module.exports = (a, b) => a - b;\n";
const fixed = "module.exports = (a, b) => a + b;\n";
await writeFile(join(workspaceRoot, "sum.cjs"), original);
await writeFile(
  join(workspaceRoot, "sum.test.cjs"),
  "const {test}=require('node:test');const assert=require('node:assert/strict');const sum=require('./sum.cjs');test('adds two numbers',()=>assert.equal(sum(2,3),5));\n",
);
await writeFile(
  join(workspaceRoot, "package.json"),
  JSON.stringify({
    name: "agent-browser-project",
    scripts: {
      test: "node --test sum.test.cjs",
      build: "node --check sum.cjs",
    },
  }),
);
const queues = {
  ceo: [
    ["list_files", { path: ".", depth: 1 }],
    [
      "submit_plan",
      {
        summary:
          "Frontend sửa hàm cộng. QA chạy test, phối hợp sửa lỗi và xác nhận bản cuối.",
        tasks: [
          {
            id: "fix-sum",
            agentId: "frontend",
            title: "Sửa hàm cộng",
            instructions: "Sửa sum.cjs theo test hiện có.",
            dependsOn: [],
          },
        ],
      },
    ],
  ],
  frontend: [
    ["read_file", { path: "sum.cjs" }],
    [
      "write_file",
      { path: "sum.cjs", content: buggy, expectedContent: original },
    ],
    [
      "remember",
      {
        note: "Dự án dùng CommonJS, node --test và npm run build để kiểm tra cú pháp.",
      },
    ],
    [
      "finish_task",
      { outcome: "completed", summary: "Đã sửa sum.cjs, chuyển QA kiểm tra." },
    ],
    ["read_file", { path: "sum.cjs" }],
    ["write_file", { path: "sum.cjs", content: fixed, expectedContent: buggy }],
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
          "Test adds two numbers thất bại: kết quả -1 thay vì 5. Sửa sum.cjs rồi báo lại.",
      },
    ],
    ["run_checks", { check: "test", cwd: "." }],
    ["run_checks", { check: "build", cwd: "." }],
    [
      "finish_task",
      {
        outcome: "completed",
        summary:
          "Test và build đã PASS sau lần sửa cuối. Đã kiểm chứng 2 + 3 = 5.",
      },
    ],
  ],
};
const app = createApp({
  env: { AI_API_KEY: "browser-fixture-only" },
  configPath,
  runtimeOptions: { workspaceRoot, dataRoot },
  fetchImpl: async (_url, options) => {
    const body = JSON.parse(options.body);
    if (
      body.messages.some((message) =>
        message.content?.includes("Dừng thử nghiệm"),
      )
    ) {
      return new Promise((_resolve, reject) => {
        options.signal.addEventListener(
          "abort",
          () => reject(Error("cancelled")),
          { once: true },
        );
      });
    }
    await new Promise((resolve) => setTimeout(resolve, 140));
    if (!body.tools)
      return {
        ok: true,
        json: async () => ({
          choices: [
            {
              message: {
                content:
                  "Đã sửa hàm cộng trong sum.cjs. QA phát hiện lỗi ở bản đầu và trao đổi với Frontend để sửa lại.\n\nKiểm chứng cuối: npm test và npm run build đều PASS. Thay đổi được lưu trong workspace.",
              },
              finish_reason: "stop",
            },
          ],
        }),
      };
    const next = queues[body.model]?.shift();
    assert(next, `Unexpected fixture model call ${body.model}`);
    return {
      ok: true,
      json: async () => ({
        choices: [
          {
            message: {
              role: "assistant",
              content: null,
              tool_calls: [
                {
                  id: `tool-${Date.now()}`,
                  type: "function",
                  function: {
                    name: next[0],
                    arguments: JSON.stringify(next[1]),
                  },
                },
              ],
            },
            finish_reason: "tool_calls",
          },
        ],
        usage: { total_tokens: 20 },
      }),
    };
  },
});
const server = app.listen(0, "127.0.0.1");
await new Promise((resolve) => server.once("listening", resolve));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ channel: "chrome", headless: true });
const errors = [];
try {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 960 },
  });
  await context.route("**/api/**", async (route) => {
    const url = new URL(route.request().url());
    const response = await route.fetch({
      url: base + url.pathname + url.search,
    });
    await route.fulfill({ response });
  });
  const page = await context.newPage();
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("http://127.0.0.1:5173/");
  await page
    .locator(".runtime-workspace")
    .getByText(workspaceRoot, { exact: true })
    .waitFor();
  assert.equal(
    await page
      .getByRole("button", { name: "Tự thực thi", exact: true })
      .getAttribute("aria-pressed"),
    "true",
  );
  await page.screenshot({ path: out + "/welcome.png", fullPage: true });
  const input = page.getByRole("textbox", { name: "Tin nhắn cho CEO" });
  await input.fill(
    "Sửa hàm cộng trong sum.cjs để test hiện có thành công, sau đó chạy build.",
  );
  await input.press("Enter");
  await page
    .getByRole("region", { name: "Tiến độ thực thi của đội ngũ" })
    .waitFor();
  await page.reload();
  await page
    .getByRole("region", { name: "Tiến độ thực thi của đội ngũ" })
    .waitFor();
  await page
    .getByRole("heading", { name: "Đã hoàn thành", exact: true })
    .waitFor({ timeout: 30000 });
  const runs = (await (await fetch(`${base}/api/runs`)).json()).runs;
  assert.equal(runs.length, 1);
  assert.equal(runs[0].status, "completed");
  assert.equal(await readFile(join(workspaceRoot, "sum.cjs"), "utf8"), fixed);
  assert.deepEqual(
    runs[0].checks.map((check) => check.passed),
    [false, true, true],
  );
  assert.equal(runs[0].communications.length, 1);
  assert.equal(await page.locator(".is-assistant").count(), 1);
  await page.locator(".run-panel").scrollIntoViewIfNeeded();
  await page.screenshot({ path: out + "/completed.png", fullPage: true });
  await page.getByText("Kết quả kiểm thử (3)", { exact: true }).click();
  await page
    .locator(".run-evidence")
    .filter({ hasText: "Kết quả kiểm thử (3)" })
    .locator("details")
    .nth(1)
    .locator("summary")
    .click();
  await page.screenshot({ path: out + "/checks.png", fullPage: true });
  await page.getByText("File đã thay đổi (1)", { exact: true }).click();
  await page.locator(".run-file-diff").count();
  await page
    .locator(".run-evidence")
    .filter({ hasText: "File đã thay đổi (1)" })
    .locator("details > summary")
    .click();
  await page.screenshot({ path: out + "/files.png", fullPage: true });
  await page.reload();
  await page
    .getByRole("heading", { name: "Đã hoàn thành", exact: true })
    .waitFor();
  assert.equal(await page.locator(".is-assistant").count(), 1);
  for (const width of [1024, 768, 375, 320]) {
    await page.setViewportSize({ width, height: 844 });
    await page
      .getByRole("heading", { name: "Đã hoàn thành", exact: true })
      .scrollIntoViewIfNeeded();
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
      `Overflow at ${width}`,
    );
    const send = page.getByRole("button", {
      name: "Gửi tin nhắn cho CEO",
      exact: true,
    });
    await send.scrollIntoViewIfNeeded();
    assert(await send.isVisible());
    await page.screenshot({ path: out + `/${width}.png`, fullPage: true });
  }
  await page.setViewportSize({ width: 1440, height: 960 });
  await page
    .getByRole("navigation", { name: "Các trang" })
    .getByRole("link", { name: "Danh sách Agent", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Chọn Frontend Agent", exact: true })
    .click();
  await page.getByText("Bộ nhớ riêng của Agent", { exact: true }).click();
  await page
    .getByText(
      "Dự án dùng CommonJS, node --test và npm run build để kiểm tra cú pháp.",
      { exact: true },
    )
    .waitFor();
  await page.screenshot({ path: out + "/memory.png", fullPage: true });
  await page
    .getByRole("navigation", { name: "Các trang" })
    .getByRole("link", { name: "Home", exact: true })
    .click();
  await page.locator(".chat-new").click();
  await input.fill("Dừng thử nghiệm");
  await input.press("Enter");
  await page
    .getByRole("button", { name: "Dừng thực thi", exact: true })
    .click();
  await page
    .getByRole("heading", { name: "Đã dừng", exact: true })
    .waitFor({ timeout: 10000 });
  await page.screenshot({ path: out + "/cancelled.png", fullPage: true });
  assert.deepEqual(errors, []);
  await writeFile(
    out + "/verification.json",
    JSON.stringify(
      {
        status: "PASS",
        provider: "controlled tool-calling fixture; no live provider",
        realFilesystemEdits: true,
        realTestFailureRepairPass: true,
        automaticCEOPlan: true,
        agentConversation: true,
        durableSeparateMemory: true,
        reloadRestoresJob: true,
        duplicateExecutionPrevented: true,
        cancellation: true,
        checks: runs[0].checks.map(({ command, passed, exitCode }) => ({
          command,
          passed,
          exitCode,
        })),
        widths: [1440, 1024, 768, 375, 320],
        errors,
      },
      null,
      2,
    ),
  );
  console.log(
    "PASS autonomous runtime: actual edits, failing test, agent-to-agent repair, tests/build PASS, memory, reload, cancellation, responsive UI",
  );
} finally {
  await app.locals.shutdown();
  await browser.close();
  await new Promise((resolve) => server.close(resolve));
  await rm(directory, { recursive: true, force: true });
}
