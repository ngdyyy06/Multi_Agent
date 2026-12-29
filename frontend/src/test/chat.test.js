import { describe, it, expect, beforeEach, vi } from "vitest";
import { parseHistory, useChatStore } from "../stores/chatStore";
import { waitFor } from "@testing-library/react";
beforeEach(() => {
  localStorage.clear();
  useChatStore.setState({
    conversations: [],
    activeId: null,
    storageError: "",
    busyIds: [],
    defaultMode: "consult",
  });
});
describe("Lịch sử chat CEO cục bộ", () => {
  it("không làm hỏng giao diện khi dữ liệu lưu không hợp lệ", () => {
    expect(parseHistory("{bad")).toEqual([]);
    expect(parseHistory("{}")).toEqual([]);
    expect(parseHistory('[null,{"id":2}]')).toEqual([]);
  });
  it("tin nhắn lỗi kết nối vẫn được lưu và không tạo câu trả lời AI", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(Error("offline"));
    useChatStore.getState().setDraft("  Lập kế hoạch dự án  ");
    expect(useChatStore.getState().send()).toBe(true);
    await waitFor(() => expect(useChatStore.getState().busyIds).toEqual([]));
    const c = useChatStore.getState().conversations[0];
    expect(c.messages).toHaveLength(1);
    expect(c.messages[0]).toMatchObject({
      text: "Lập kế hoạch dự án",
      status: "error",
    });
    expect(c.draft).toBe("");
    expect(
      parseHistory(localStorage.getItem("agent-office.ceo-chat.v1"))[0]
        .messages[0].text,
    ).toBe("Lập kế hoạch dự án");
  });
  it("gửi đúng đội ngũ, chống gửi lặp và giữ phản hồi ở đúng cuộc trò chuyện", async () => {
    let resolveRequest;
    const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveRequest = resolve;
        }),
    );
    const s = useChatStore.getState();
    s.setDraft("Thiết kế giao diện");
    s.toggleTeam("frontend");
    const firstId = useChatStore.getState().activeId;
    expect(s.send()).toBe(true);
    s.setDraft("Nháp tiếp theo");
    expect(s.send()).toBe(false);
    expect(JSON.parse(fetchMock.mock.calls[0][1].body).teamIds).toEqual([
      "frontend",
    ]);
    s.createConversation();
    s.setDraft("Cuộc trò chuyện khác");
    resolveRequest({
      ok: true,
      json: async () => ({
        reply: { text: "Kế hoạch giao diện", model: "test-model" },
        consultations: [{ agentId: "frontend", text: "Thiết kế component" }],
      }),
    });
    await waitFor(() => expect(useChatStore.getState().busyIds).toEqual([]));
    const first = useChatStore
      .getState()
      .conversations.find((c) => c.id === firstId);
    expect(first.messages).toHaveLength(2);
    expect(first.messages[1]).toMatchObject({
      role: "assistant",
      text: "Kế hoạch giao diện",
      status: "sent",
    });
    expect(first.draft).toBe("Nháp tiếp theo");
    expect(useChatStore.getState().conversations[0].messages).toEqual([]);
    expect(
      parseHistory(localStorage.getItem("agent-office.ceo-chat.v1")).find(
        (c) => c.id === firstId,
      ).messages[1].role,
    ).toBe("assistant");
  });
  it("gửi lại tin thất bại không nhân đôi và khôi phục lượt gián đoạn", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce({
        ok: false,
        json: async () => ({ error: "Chưa có key" }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          reply: { text: "Đã nhận", model: "test-model" },
          consultations: [],
        }),
      });
    const s = useChatStore.getState();
    s.setDraft("Xin chào");
    s.send();
    await waitFor(() => expect(useChatStore.getState().busyIds).toEqual([]));
    const c = useChatStore.getState().conversations[0];
    expect(c.messages[0].error).toBe("Chưa có key");
    await s.deliver(c.id, c.messages[0].id);
    expect(useChatStore.getState().conversations[0].messages).toHaveLength(2);
    const interrupted = parseHistory(
      JSON.stringify([
        { ...c, messages: [{ ...c.messages[0], status: "sending" }] },
      ]),
    );
    expect(interrupted[0].messages[0].status).toBe("error");
  });
  it("giữ draft riêng khi chuyển hội thoại và từ chối tin trống", () => {
    const s = useChatStore.getState();
    const a = s.createConversation();
    s.setDraft("Bản nháp A");
    const b = s.createConversation();
    s.setDraft("Bản nháp B");
    s.select(a);
    expect(
      useChatStore.getState().conversations.find((c) => c.id === a).draft,
    ).toBe("Bản nháp A");
    s.select(b);
    s.setDraft("   ");
    expect(s.send()).toBe(false);
  });
  it("lỗi lưu thiết bị vẫn giữ nội dung trong phiên", () => {
    const spy = vi
      .spyOn(Object.getPrototypeOf(localStorage), "setItem")
      .mockImplementation(() => {
        throw Error("quota");
      });
    useChatStore.getState().setDraft("Giữ lại nội dung");
    expect(useChatStore.getState().storageError).toContain("Không thể lưu");
    expect(useChatStore.getState().conversations[0].draft).toBe(
      "Giữ lại nội dung",
    );
    spy.mockRestore();
  });
});
