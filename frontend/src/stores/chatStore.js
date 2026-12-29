import { create } from "zustand";
import { api } from "./agentStore";
import { useRuntimeStore, finalRunStatuses } from "./runtimeStore";
const KEY = "agent-office.ceo-chat.v1";
const runTimers = new Map();
export function parseHistory(value) {
  try {
    const data = JSON.parse(value);
    if (!Array.isArray(data)) return [];
    return data
      .filter(
        (c) =>
          c &&
          typeof c.id === "string" &&
          typeof c.title === "string" &&
          Array.isArray(c.messages),
      )
      .map((c) => ({
        ...c,
        draft: typeof c.draft === "string" ? c.draft : "",
        messages: c.messages
          .filter(
            (m) =>
              m &&
              typeof m.id === "string" &&
              typeof m.text === "string" &&
              typeof m.createdAt === "string",
          )
          .map((m) => ({
            ...m,
            role: m.role === "assistant" ? "assistant" : "user",
            status:
              m.status === "sending" && !m.runId
                ? "error"
                : ["sent", "error", "sending"].includes(m.status)
                  ? m.status
                  : "pending",
            error:
              m.status === "sending" && !m.runId
                ? "Lượt gửi trước bị gián đoạn. Bạn có thể thử lại."
                : m.error,
          })),
      }));
  } catch {
    return [];
  }
}
const load = () => {
  try {
    return parseHistory(localStorage.getItem(KEY));
  } catch {
    return [];
  }
};
function save(conversations) {
  try {
    localStorage.setItem(KEY, JSON.stringify(conversations));
    return "";
  } catch {
    return "Không thể lưu trên thiết bị. Nội dung vẫn được giữ trong phiên này.";
  }
}
const initial = load();
export const useChatStore = create((set, get) => ({
  conversations: initial,
  activeId: initial[0]?.id || null,
  storageError: "",
  busyIds: [],
  defaultMode: "execute",
  setMode: (mode) => {
    if (!["execute", "consult"].includes(mode)) return;
    if (!get().activeId) get().createConversation();
    if (get().busyIds.includes(get().activeId)) return;
    const conversations = get().conversations.map((c) =>
      c.id === get().activeId ? { ...c, mode } : c,
    );
    set({ conversations, storageError: save(conversations) });
  },
  syncRun: (run) => {
    useRuntimeStore.getState().merge([run]);
    const done = finalRunStatuses.has(run.status);
    const conversations = get().conversations.map((c) => {
      if (
        c.id !== run.conversationId ||
        !c.messages.some((m) => m.id === run.clientRequestId)
      )
        return c;
      const messages = c.messages.map((m) =>
        m.id === run.clientRequestId
          ? {
              ...m,
              runId: run.id,
              mode: "execute",
              status: done ? "sent" : "sending",
              error: "",
            }
          : m,
      );
      if (done && !messages.some((m) => m.executionRunId === run.id))
        messages.push({
          id: crypto.randomUUID(),
          role: "assistant",
          status: "sent",
          executionRunId: run.id,
          text:
            run.result ||
            `${run.status === "cancelled" ? "Đã dừng lượt thực thi." : "Lượt thực thi chưa hoàn thành."} ${run.error || "Xem tiến độ và log để biết công việc còn lại."}${run.changes.length ? ` Có ${run.changes.length} file đã được ghi; thay đổi được giữ nguyên.` : ""}`,
          createdAt: run.finishedAt || new Date().toISOString(),
          model: "CEO · Báo cáo thực thi",
        });
      return { ...c, messages, executionError: "" };
    });
    const matching = conversations.some(
      (c) =>
        c.id === run.conversationId &&
        c.messages.some((m) => m.id === run.clientRequestId),
    );
    const busyIds = !matching
      ? get().busyIds
      : done
        ? get().busyIds.filter((id) => id !== run.conversationId)
        : [...new Set([...get().busyIds, run.conversationId])];
    set({ conversations, busyIds, storageError: save(conversations) });
  },
  watchRun: (id) => {
    if (runTimers.has(id)) return;
    const poll = async () => {
      let done = false;
      try {
        const run = await useRuntimeStore.getState().refresh(id);
        get().syncRun(run);
        done = finalRunStatuses.has(run.status);
      } catch (error) {
        const run = useRuntimeStore.getState().runs[id];
        const conversations = get().conversations.map((c) =>
          c.id === run?.conversationId
            ? {
                ...c,
                executionError: `${error.message} Lượt chạy ở backend có thể vẫn tiếp tục; đang kết nối lại.`,
              }
            : c,
        );
        set({ conversations });
      }
      if (done) runTimers.delete(id);
      else runTimers.set(id, setTimeout(poll, 1500));
    };
    runTimers.set(id, null);
    void poll();
  },
  restoreRuns: async (conversationId) => {
    try {
      const runs = await useRuntimeStore
        .getState()
        .loadConversation(conversationId);
      runs
        .slice()
        .reverse()
        .forEach((run) => {
          get().syncRun(run);
          if (!finalRunStatuses.has(run.status)) get().watchRun(run.id);
        });
    } catch {
      /* The visible runtime connection status supports reconnecting. */
    }
  },
  toggleTeam: (id) => {
    if (!get().activeId) get().createConversation();
    const conversations = get().conversations.map((c) =>
      c.id === get().activeId
        ? {
            ...c,
            teamIds: (c.teamIds || []).includes(id)
              ? c.teamIds.filter((v) => v !== id)
              : [...(c.teamIds || []), id],
          }
        : c,
    );
    set({ conversations, storageError: save(conversations) });
  },
  deliver: async (conversationId, messageId) => {
    if (get().busyIds.includes(conversationId)) return;
    const current = get().conversations.find((c) => c.id === conversationId);
    const index = current?.messages.findIndex((m) => m.id === messageId);
    if (index == null || index < 0) return;
    const update = (transform) => {
      const conversations = get().conversations.map((c) =>
        c.id === conversationId ? transform(c) : c,
      );
      set({ conversations, storageError: save(conversations) });
    };
    set({ busyIds: [...get().busyIds, conversationId] });
    update((c) => ({
      ...c,
      messages: c.messages.map((m) =>
        m.id === messageId
          ? { ...m, status: "sending", error: "", consultations: [] }
          : m,
      ),
    }));
    try {
      if (current.messages[index].mode === "execute") {
        const run = await useRuntimeStore.getState().start({
          conversationId,
          clientRequestId: messageId,
          messages: current.messages
            .slice(0, index + 1)
            .filter((m) => m.id === messageId || m.status === "sent")
            .map((m) => ({ role: m.role || "user", content: m.text })),
        });
        get().syncRun(run);
        if (!finalRunStatuses.has(run.status)) get().watchRun(run.id);
        return;
      }
      const data = await api("/api/chat", {
        method: "POST",
        signal: AbortSignal.timeout(200000),
        body: JSON.stringify({
          messages: current.messages
            .slice(0, index + 1)
            .filter((m) => m.id === messageId || m.status === "sent")
            .map((m) => ({ role: m.role || "user", content: m.text })),
          teamIds: current.messages[index].teamIds || current.teamIds || [],
        }),
      });
      if (!data.reply || typeof data.reply.text !== "string")
        throw Error("AI trả về dữ liệu không hợp lệ. Hãy thử lại.");
      update((c) => ({
        ...c,
        messages: [
          ...c.messages.map((m) =>
            m.id === messageId ? { ...m, status: "sent" } : m,
          ),
          {
            id: crypto.randomUUID(),
            role: "assistant",
            text: data.reply.text,
            model: data.reply.model,
            consultations: data.consultations,
            createdAt: new Date().toISOString(),
            status: "sent",
          },
        ],
      }));
    } catch (error) {
      update((c) => ({
        ...c,
        messages: c.messages.map((m) =>
          m.id === messageId
            ? {
                ...m,
                status: "error",
                error: error.message,
                consultations: error.consultations || [],
              }
            : m,
        ),
      }));
    } finally {
      const conversation = get().conversations.find(
        (c) => c.id === conversationId,
      );
      if (
        !conversation?.messages.some((m) => m.status === "sending" && m.runId)
      )
        set({ busyIds: get().busyIds.filter((id) => id !== conversationId) });
    }
  },
  select: (id) => {
    if (get().conversations.some((c) => c.id === id)) set({ activeId: id });
  },
  createConversation: () => {
    const conversation = {
      id: crypto.randomUUID(),
      title: "Cuộc trò chuyện mới",
      draft: "",
      messages: [],
      mode: get().defaultMode,
      createdAt: new Date().toISOString(),
    };
    const conversations = [conversation, ...get().conversations];
    set({
      conversations,
      activeId: conversation.id,
      storageError: save(conversations),
    });
    return conversation.id;
  },
  setDraft: (text) => {
    if (!get().activeId) get().createConversation();
    const conversations = get().conversations.map((c) =>
      c.id === get().activeId ? { ...c, draft: text } : c,
    );
    set({ conversations, storageError: save(conversations) });
  },
  send: () => {
    const current = get().conversations.find((c) => c.id === get().activeId);
    const text = current?.draft.trim();
    if (!text || text.length > 12000 || get().busyIds.includes(current.id))
      return false;
    const message = {
      id: crypto.randomUUID(),
      text,
      createdAt: new Date().toISOString(),
      status: "pending",
      role: "user",
      mode: current.mode || "consult",
      teamIds: [...(current.teamIds || [])],
    };
    const conversations = get().conversations.map((c) =>
      c.id === current.id
        ? {
            ...c,
            title: c.messages.length ? c.title : text.slice(0, 60),
            draft: "",
            messages: [...c.messages, message],
          }
        : c,
    );
    set({ conversations, storageError: save(conversations) });
    void get().deliver(current.id, message.id);
    return true;
  },
}));
