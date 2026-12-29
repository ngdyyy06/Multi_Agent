import express from "express";
import { createAI } from "./ai.js";
import { AgentRuntime } from "./runtime/engine.js";

export function createApp(options) {
  const app = express();
  const ai = createAI(options);
  let runtime;
  const getRuntime = () =>
    (runtime ||= new AgentRuntime({
      ai,
      env: options?.env,
      ...options?.runtimeOptions,
    }));
  app.locals.shutdown = async () => {
    if (runtime) await runtime.shutdown();
  };
  app.disable("x-powered-by");
  app.use(express.json({ limit: "256kb" }));
  app.use((request, response, next) => {
    const origin = request.get("origin");
    if (
      origin &&
      ![
        "http://127.0.0.1:5173",
        "http://localhost:5173",
        "http://127.0.0.1:4173",
        "http://localhost:4173",
      ].includes(origin)
    )
      return response
        .status(403)
        .json({ error: "Nguồn yêu cầu không được phép." });
    if (
      !["GET", "HEAD"].includes(request.method) &&
      !request.is("application/json")
    )
      return response
        .status(415)
        .json({ error: "Yêu cầu phải có định dạng JSON." });
    next();
  });
  app.get("/api/health", (_req, res) =>
    res.json({
      service: "agent-office",
      mode: "live",
      aiConnected: ai.connected(),
    }),
  );
  app.get("/api/agents", async (_req, res) =>
    res.json({ agents: await ai.list(), aiConnected: ai.connected() }),
  );
  app.put("/api/agents/:id", async (req, res) =>
    res.json({ agent: await ai.update(req.params.id, req.body) }),
  );
  app.get("/api/runtime", async (_req, res) =>
    res.json(await getRuntime().info()),
  );
  app.get("/api/agents/:id/memory", async (req, res) =>
    res.json({ entries: await getRuntime().memory(req.params.id) }),
  );
  app.get("/api/runs", async (req, res) =>
    res.json({
      runs: await getRuntime().list(
        typeof req.query.conversationId === "string"
          ? req.query.conversationId
          : undefined,
      ),
    }),
  );
  app.get("/api/runs/:id", async (req, res) =>
    res.json({ run: await getRuntime().get(req.params.id) }),
  );
  app.post("/api/runs", async (req, res) =>
    res.status(202).json({ run: await getRuntime().start(req.body) }),
  );
  app.post("/api/runs/:id/cancel", async (req, res) =>
    res.json({ run: await getRuntime().cancel(req.params.id) }),
  );
  let inFlight = 0;
  app.post("/api/chat", async (req, res, next) => {
    if (inFlight >= 3)
      return res.status(429).json({
        error: "Đang xử lý các cuộc trò chuyện khác. Vui lòng thử lại sau.",
      });
    inFlight++;
    const controller = new AbortController();
    res.on("close", () => {
      if (!res.writableEnded) controller.abort();
    });
    try {
      res.json(await ai.chat(req.body, controller.signal));
    } catch (error) {
      next(error);
    } finally {
      inFlight--;
    }
  });
  app.use((error, _req, res, _next) => {
    const status = error.status || 500;
    res.status(status).json({
      error:
        status >= 500 && !error.status
          ? "Backend gặp lỗi. Kiểm tra cấu hình và thử lại."
          : error.message,
      consultations: error.consultations || [],
    });
  });
  return app;
}
export const app = createApp();
