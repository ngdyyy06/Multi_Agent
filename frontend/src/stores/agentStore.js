import { create } from "zustand";
import { agents } from "../features/departments/data";

export async function api(path, options = {}) {
  let response;
  try {
    response = await fetch(path, {
      ...options,
      headers: { "Content-Type": "application/json", ...options.headers },
    });
  } catch {
    throw Error(
      "Không thể kết nối backend. Hãy chạy npm run dev:backend rồi thử lại.",
    );
  }
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    const error = Error(
      data?.error ||
        "Không thể kết nối backend. Hãy kiểm tra dịch vụ và thử lại.",
    );
    error.consultations = data?.consultations || [];
    throw error;
  }
  return data;
}
export const useAgentStore = create((set, get) => ({
  agents: agents.map((a) => ({
    ...a,
    model: "",
    instructions: "",
    enabled: false,
    connected: false,
  })),
  loading: false,
  loaded: false,
  error: "",
  aiConnected: false,
  load: async () => {
    if (get().loading) return;
    set({ loading: true, error: "" });
    try {
      const data = await api("/api/agents");
      set({ agents: data.agents, aiConnected: data.aiConnected, loaded: true });
    } catch (error) {
      set({ error: error.message, loaded: false, aiConnected: false });
    } finally {
      set({ loading: false });
    }
  },
  save: async (id, values) => {
    const { agent } = await api(`/api/agents/${id}`, {
      method: "PUT",
      body: JSON.stringify(values),
    });
    set({ agents: get().agents.map((a) => (a.id === id ? agent : a)) });
  },
}));
