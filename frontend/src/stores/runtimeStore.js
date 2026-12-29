import { create } from "zustand";
import { api } from "./agentStore";

export const finalRunStatuses = new Set([
  "completed",
  "needs_review",
  "failed",
  "cancelled",
  "interrupted",
]);
export const useRuntimeStore = create((set, get) => ({
  info: null,
  runs: {},
  error: "",
  loading: false,
  loadInfo: async () => {
    set({ loading: true });
    try {
      set({ info: await api("/api/runtime"), error: "" });
    } catch (error) {
      set({ error: error.message });
    } finally {
      set({ loading: false });
    }
  },
  loadConversation: async (conversationId) => {
    const data = await api(
      `/api/runs?conversationId=${encodeURIComponent(conversationId)}`,
    );
    get().merge(data.runs);
    return data.runs;
  },
  merge: (runs) =>
    set({
      runs: {
        ...get().runs,
        ...Object.fromEntries(runs.map((run) => [run.id, run])),
      },
    }),
  refresh: async (id) => {
    const { run } = await api(`/api/runs/${id}`);
    get().merge([run]);
    return run;
  },
  start: async (payload) => {
    const { run } = await api("/api/runs", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    get().merge([run]);
    return run;
  },
  cancel: async (id) => {
    const { run } = await api(`/api/runs/${id}/cancel`, {
      method: "POST",
      body: "{}",
    });
    get().merge([run]);
    return run;
  },
}));
