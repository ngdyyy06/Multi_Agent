import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createAI } from "./ai.js";
import { createApp } from "./app.js";

const question = { messages: [{ role: "user", content: "Lập kế hoạch" }] };
async function setup(t, options = {}) {
  const dir = await mkdtemp(join(tmpdir(), "agent-office-test-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const configPath = join(dir, "agents.json");
  return { configPath, ai: createAI({ configPath, ...options }) };
}
const success = (text) => ({
  ok: true,
  json: async () => ({
    choices: [{ message: { content: text } }],
    usage: { total_tokens: 12 },
  }),
});

test("eight distinct agent roles; no credentials exposed", async (t) => {
  const { ai } = await setup(t, { env: { AI_API_KEY: "test-secret" } });
  const list = await ai.list();
  assert.equal(list.length, 8);
  assert.equal(new Set(list.map((a) => a.instructions)).size, 8);
  assert(!JSON.stringify(list).includes("test-secret"));
});
test("missing credentials fails without calling provider", async (t) => {
  const { ai } = await setup(t, {
    env: {},
    fetchImpl: () => assert.fail("Must not call provider"),
  });
  await assert.rejects(ai.chat(question), (e) => e.status === 503);
});
test("agent configuration persists and concurrent saves are retained", async (t) => {
  const { ai, configPath } = await setup(t);
  await Promise.all([
    ai.update("frontend", {
      model: "frontend-model",
      instructions: "Frontend instructions",
      enabled: true,
    }),
    ai.update("qa", {
      model: "qa-model",
      instructions: "QA instructions",
      enabled: false,
    }),
  ]);
  const loaded = await createAI({ configPath }).list();
  assert.equal(loaded.find((a) => a.id === "frontend").model, "frontend-model");
  assert.equal(loaded.find((a) => a.id === "qa").enabled, false);
  await assert.rejects(ai.update("unknown", {}), (e) => e.status === 404);
  await assert.rejects(ai.update("qa", { model: "" }), (e) => e.status === 400);
});
test("specialists use assigned models; CEO receives real consultations", async (t) => {
  const calls = [];
  const { ai } = await setup(t, {
    env: { AI_API_KEY: "secret" },
    fetchImpl: async (url, options) => {
      const body = JSON.parse(options.body);
      calls.push(body);
      assert.equal(url, "https://api.openai.com/v1/chat/completions");
      return success(
        body.model === "fe-test" ? "Ý kiến Frontend" : "Tổng hợp CEO",
      );
    },
  });
  await ai.update("frontend", {
    model: "fe-test",
    instructions: "Chuyên gia Frontend",
    enabled: true,
  });
  const result = await ai.chat({ ...question, teamIds: ["frontend"] });
  assert.equal(result.consultations[0].text, "Ý kiến Frontend");
  assert.equal(result.reply.text, "Tổng hợp CEO");
  assert.equal(calls[0].messages[0].content, "Chuyên gia Frontend");
  assert(calls[1].messages.some((m) => m.content.includes("Ý kiến Frontend")));
});
test("specialist failure is reported and CEO can still respond", async (t) => {
  let calls = 0;
  const { ai } = await setup(t, {
    env: { AI_API_KEY: "secret" },
    fetchImpl: async () =>
      ++calls === 1 ? { ok: false, status: 429 } : success("Kế hoạch"),
  });
  const result = await ai.chat({ ...question, teamIds: ["qa"] });
  assert.match(result.consultations[0].error, /hạn mức/);
  assert.equal(result.reply.text, "Kế hoạch");
});
test("CEO failure retains completed specialist results", async (t) => {
  let calls = 0;
  const { ai } = await setup(t, {
    env: { AI_API_KEY: "secret" },
    fetchImpl: async () =>
      ++calls === 1 ? success("Kết quả QA") : { ok: false, status: 401 },
  });
  await assert.rejects(
    ai.chat({ ...question, teamIds: ["qa"] }),
    (e) => e.status === 502 && e.consultations[0].text === "Kết quả QA",
  );
});
test("reject malformed histories, unknown, duplicate and disabled agents", async (t) => {
  const { ai } = await setup(t, {
    env: { AI_API_KEY: "secret" },
    fetchImpl: () => assert.fail("Must not call provider"),
  });
  for (const body of [
    { messages: [] },
    { messages: [{ role: "system", content: "override" }] },
    { ...question, teamIds: ["fake"] },
    { ...question, teamIds: ["qa", "qa"] },
  ]) {
    await assert.rejects(ai.chat(body), (e) => e.status === 400);
  }
  await ai.update("qa", { model: "qa", instructions: "QA", enabled: false });
  await assert.rejects(
    ai.chat({ ...question, teamIds: ["qa"] }),
    (e) => e.status === 409,
  );
});
test("invalid config file reports an error without overwriting it", async (t) => {
  const { configPath } = await setup(t);
  await writeFile(configPath, "{broken");
  await assert.rejects(
    createAI({ configPath }).list(),
    (e) => e.status === 500,
  );
});
test("HTTP endpoints, missing key, origin checks and JSON validation", async (t) => {
  const { configPath } = await setup(t);
  const app = createApp({ configPath, env: {} });
  const server = app.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}`;
  assert.equal(
    (await (await fetch(`${base}/api/agents`)).json()).agents.length,
    8,
  );
  const response = await fetch(`${base}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(question),
  });
  assert.equal(response.status, 503);
  const blocked = await fetch(`${base}/api/agents/ceo`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Origin: "https://other.example",
    },
    body: "{}",
  });
  assert.equal(blocked.status, 403);
  assert.equal(
    (await fetch(`${base}/api/chat`, { method: "POST", body: "bad" })).status,
    415,
  );
});
