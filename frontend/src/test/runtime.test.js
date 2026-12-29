import { beforeEach, describe, expect, it, vi } from "vitest";
import { waitFor } from "@testing-library/react";
import { parseHistory, useChatStore } from "../stores/chatStore";
import { useRuntimeStore } from "../stores/runtimeStore";

const snapshot = (overrides = {}) => ({
  id: "run-one",
  conversationId: "conversation-one",
  clientRequestId: "message-one",
  workspaceRoot: "D:/project",
  status: "running",
  tasks: [],
  events: [],
  changes: [],
  checks: [],
  communications: [],
  modelCalls: 1,
  result: "",
  ...overrides,
});
beforeEach(() => {
  localStorage.clear();
  useChatStore.setState({
    conversations: [],
    activeId: null,
    busyIds: [],
    storageError: "",
    defaultMode: "execute",
  });
  useRuntimeStore.setState({ runs: {}, info: null, error: "" });
});

describe("CEO tự thực thi", () => {
  it("hội thoại mới mặc định tự thực thi; hội thoại cũ giữ chế độ tư vấn", () => {
    const s = useChatStore.getState();
    s.createConversation();
    expect(useChatStore.getState().conversations[0].mode).toBe("execute");
    s.setMode("consult");
    expect(useChatStore.getState().conversations[0].mode).toBe("consult");
    const old = parseHistory(
      JSON.stringify([{ id: "old", title: "Old", messages: [] }]),
    );
    expect(old[0].mode).toBeUndefined();
  });
  it("gửi tới job API với ID ổn định; chỉ thêm một báo cáo khi poll/restore lặp", async () => {
    let calls = 0;
    vi.spyOn(globalThis, "fetch").mockImplementation(async (url, options) => {
      calls++;
      expect(url).toBe("/api/runs");
      const body = JSON.parse(options.body);
      return {
        ok: true,
        json: async () => ({
          run: snapshot({
            conversationId: body.conversationId,
            clientRequestId: body.clientRequestId,
            status: "completed",
            result: "Đã sửa code và chạy test.",
          }),
        }),
      };
    });
    const s = useChatStore.getState();
    s.setDraft("Tạo trang đăng nhập");
    expect(s.send()).toBe(true);
    await waitFor(() => expect(useChatStore.getState().busyIds).toEqual([]));
    expect(calls).toBe(1);
    const run = useRuntimeStore.getState().runs["run-one"];
    s.syncRun(run);
    s.syncRun(run);
    const messages = useChatStore.getState().conversations[0].messages;
    expect(messages).toHaveLength(2);
    expect(messages[0].runId).toBe("run-one");
    expect(messages[1]).toMatchObject({
      role: "assistant",
      executionRunId: "run-one",
      text: "Đã sửa code và chạy test.",
    });
  });
  it("khôi phục run đang chạy giữ busy và không ghi kết quả nhầm hội thoại", () => {
    useChatStore.setState({
      conversations: [
        {
          id: "conversation-one",
          title: "One",
          mode: "execute",
          messages: [
            {
              id: "message-one",
              text: "Task",
              createdAt: new Date().toISOString(),
              role: "user",
              status: "sending",
              runId: "run-one",
            },
          ],
        },
        { id: "other", title: "Other", messages: [] },
      ],
      activeId: "other",
    });
    useChatStore.getState().syncRun(snapshot());
    expect(useChatStore.getState().busyIds).toEqual(["conversation-one"]);
    const loaded = parseHistory(
      localStorage.getItem("agent-office.ceo-chat.v1"),
    );
    expect(loaded[0].messages[0].status).toBe("sending");
    expect(loaded[0].messages[0].error).toBe("");
    useChatStore
      .getState()
      .syncRun(snapshot({ status: "cancelled", error: "Người dùng đã dừng." }));
    expect(useChatStore.getState().busyIds).toEqual([]);
    expect(useChatStore.getState().conversations[1].messages).toEqual([]);
    expect(useChatStore.getState().conversations[0].messages[1].text).toContain(
      "Đã dừng",
    );
  });
  it("ID chạy được khôi phục từ backend kể cả khi chưa lưu runId trong trình duyệt", async () => {
    useChatStore.setState({
      conversations: [
        {
          id: "conversation-one",
          title: "One",
          messages: [
            {
              id: "message-one",
              text: "Task",
              createdAt: new Date().toISOString(),
              role: "user",
              status: "error",
            },
          ],
        },
      ],
      activeId: "conversation-one",
    });
    vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      json: async () => ({
        runs: [
          snapshot({ status: "interrupted", error: "Backend khởi động lại." }),
        ],
      }),
    });
    await useChatStore.getState().restoreRuns("conversation-one");
    const messages = useChatStore.getState().conversations[0].messages;
    expect(messages[0].runId).toBe("run-one");
    expect(messages).toHaveLength(2);
    expect(messages[1].text).toContain("Backend khởi động lại");
  });
});
