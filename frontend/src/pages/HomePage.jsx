import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import {
  Plus,
  MessageSquare,
  ArrowUp,
  ArrowUpRight,
  PanelLeftClose,
  PanelLeftOpen,
  Route,
  FileText,
  ListChecks,
  Clock3,
} from "lucide-react";
import Sidebar from "../components/Sidebar";
import { useChatStore } from "../stores/chatStore";
import { useAgentStore } from "../stores/agentStore";
import AgentConfiguration from "../features/departments/AgentConfiguration";
import Dialog from "../components/Dialog";
import { useRuntimeStore } from "../stores/runtimeStore";
import RunPanel from "../features/runtime/RunPanel";

const starters = [
  [
    "Lập kế hoạch dự án",
    Route,
    "Giúp tôi lập kế hoạch triển khai dự án với mục tiêu, các giai đoạn và người phụ trách.",
  ],
  [
    "Phân tích yêu cầu",
    FileText,
    "Giúp tôi phân tích yêu cầu sau và xác định những thông tin cần làm rõ: ",
  ],
  [
    "Tổng hợp tiến độ",
    ListChecks,
    "Tôi muốn tổng hợp tiến độ của đội ngũ, các vướng mắc và công việc cần ưu tiên.",
  ],
];
export default function HomePage() {
  const {
    conversations,
    activeId,
    createConversation,
    select,
    setDraft,
    send,
    storageError,
    busyIds,
    deliver,
    toggleTeam,
    setMode,
    defaultMode,
    restoreRuns,
  } = useChatStore();
  const {
    agents,
    load,
    error: connectionError,
    loading,
    loaded,
    aiConnected,
  } = useAgentStore();
  const ceo = agents.find((a) => a.id === "ceo");
  const {
    info: runtimeInfo,
    loadInfo,
    error: runtimeError,
  } = useRuntimeStore();
  const busy = busyIds.includes(activeId);
  const [configId, setConfigId] = useState(null);
  const active = conversations.find((c) => c.id === activeId),
    messages = active?.messages || [],
    draft = active?.draft || "";
  const mode = active?.mode || (active ? "consult" : defaultMode);
  const [historyOpen, setHistoryOpen] = useState(false);
  const input = useRef(),
    bottom = useRef();
  useEffect(() => {
    document.title = "Home · CEO Workspace · Duy Nguyen";
    load();
    loadInfo();
  }, [load, loadInfo]);
  useEffect(() => {
    if (activeId) void restoreRuns(activeId);
  }, [activeId, restoreRuns]);
  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "nearest" });
  }, [activeId, messages.length, busy]);
  function submit(event) {
    event?.preventDefault();
    if (send()) input.current?.focus();
  }
  return (
    <div className="app-shell office-app home-app">
      <a className="skip-link" href="#home-main">
        Đến cuộc trò chuyện
      </a>
      <Sidebar />
      <div className="app-content">
        <header className="app-header office-header home-header">
          <div className="office-header-title">
            <div>
              <h1>Home</h1>
              <span className="office-product-badge">Duy Nguyen</span>
            </div>
            <p>Không gian làm việc của bạn cùng CEO Agent.</p>
          </div>
          <Link to="/van-phong" className="button secondary">
            Quản lý Agent
            <ArrowUpRight size={16} />
          </Link>
        </header>
        <main id="home-main" className="home-workspace">
          <aside
            className={`chat-history ${historyOpen ? "is-open" : ""}`}
            aria-label="Lịch sử cuộc trò chuyện"
          >
            <div className="chat-history-title">
              <span>Cuộc trò chuyện</span>
              <button
                className="icon-button history-mobile-close"
                aria-label="Đóng lịch sử"
                onClick={() => setHistoryOpen(false)}
              >
                <PanelLeftClose size={18} />
              </button>
            </div>
            <button
              className="button primary chat-new"
              onClick={() => {
                createConversation();
                setHistoryOpen(false);
                input.current?.focus();
              }}
            >
              <Plus size={17} />
              Cuộc trò chuyện mới
            </button>
            <div className="chat-history-list">
              {conversations.length ? (
                conversations.map((c) => (
                  <button
                    key={c.id}
                    className={c.id === activeId ? "selected" : ""}
                    aria-pressed={c.id === activeId}
                    onClick={() => {
                      select(c.id);
                      setHistoryOpen(false);
                    }}
                    title={c.title}
                  >
                    <MessageSquare size={16} />
                    <span>{c.title}</span>
                    {c.messages.length > 0 && (
                      <small>{c.messages.length}</small>
                    )}
                  </button>
                ))
              ) : (
                <p className="chat-history-empty">
                  Các cuộc trò chuyện của bạn sẽ xuất hiện ở đây.
                </p>
              )}
            </div>
            <div className="chat-history-note">
              <span className="chat-small-dot" />
              Lưu cục bộ trên thiết bị
            </div>
          </aside>
          <section className="ceo-chat" aria-label="Trò chuyện với CEO Agent">
            <div className="ceo-chat-heading">
              <button
                className="icon-button history-mobile-toggle"
                aria-label="Mở lịch sử"
                aria-expanded={historyOpen}
                onClick={() => setHistoryOpen(!historyOpen)}
              >
                <PanelLeftOpen size={19} />
              </button>
              <span className="ceo-avatar">CE</span>
              <div>
                <h2>CEO Agent</h2>
                <p>Điều phối đội ngũ · Ban điều hành</p>
              </div>
              <button
                type="button"
                className={`ceo-connection ${aiConnected && ceo?.enabled ? "is-connected" : ""}`}
                onClick={() => setConfigId("ceo")}
                title="Cấu hình CEO Agent"
              >
                <span />
                {loading
                  ? "Đang kết nối…"
                  : connectionError
                    ? "Backend ngoại tuyến"
                    : aiConnected && ceo?.enabled
                      ? ceo.model
                      : loaded && !ceo?.enabled
                        ? "CEO đang tắt"
                        : "Chưa có API key"}
              </button>
            </div>
            <div className="chat-scroll">
              {messages.length === 0 ? (
                <div className="chat-welcome">
                  <span className="ceo-avatar welcome-avatar">CE</span>
                  <p className="chat-eyebrow">LÀM VIỆC CÙNG CEO</p>
                  <h2>
                    Bắt đầu từ mục tiêu
                    <br />
                    của bạn.
                  </h2>
                  <p>
                    Chia sẻ ý tưởng, yêu cầu hoặc vấn đề cần giải quyết.
                    <br className="desktop-break" /> CEO là đầu mối làm việc
                    cùng đội ngũ Agent. Chọn tự thực thi để CEO phân việc, viết
                    code và kiểm thử trong workspace.
                  </p>
                  <div className="chat-starters">
                    {starters.map(([label, Icon, text]) => (
                      <button
                        key={label}
                        onClick={() => {
                          setDraft(text);
                          input.current?.focus();
                        }}
                      >
                        <Icon size={16} />
                        {label}
                        <ArrowUpRight size={14} />
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div
                  className="chat-messages"
                  role="log"
                  aria-label="Nội dung cuộc trò chuyện"
                  aria-live="polite"
                  aria-relevant="additions"
                >
                  {messages.map((message) => (
                    <article
                      className={`chat-message ${message.role === "assistant" ? "is-assistant" : ""}`}
                      key={message.id}
                    >
                      <div className="chat-message-author">
                        <span
                          className={
                            message.role === "assistant"
                              ? "ceo-avatar"
                              : "chat-user-avatar"
                          }
                        >
                          {message.role === "assistant" ? "CE" : "DN"}
                        </span>
                        <strong>
                          {message.role === "assistant" ? "CEO Agent" : "Bạn"}
                        </strong>
                        <time dateTime={message.createdAt}>
                          {new Date(message.createdAt).toLocaleTimeString(
                            "vi-VN",
                            { hour: "2-digit", minute: "2-digit" },
                          )}
                        </time>
                      </div>
                      <p>{message.text}</p>
                      {message.role !== "assistant" && (
                        <span className="chat-pending">
                          <Clock3 size={12} />
                          {message.status === "sending"
                            ? message.mode === "execute"
                              ? "Đội ngũ đang thực thi trong workspace…"
                              : "Đang tham vấn và chờ CEO phản hồi…"
                            : message.status === "sent"
                              ? "Đã gửi đến CEO"
                              : message.status === "error"
                                ? "Gửi chưa thành công"
                                : "Đã lưu trên thiết bị · Chưa gửi đến CEO"}
                        </span>
                      )}
                      {message.role === "assistant" && (
                        <span className="chat-pending">{message.model}</span>
                      )}
                      {message.error && (
                        <p className="chat-send-error" role="alert">
                          {message.error}
                        </p>
                      )}
                      {["error", "pending"].includes(message.status) &&
                        message.id ===
                          messages.filter((m) => m.role !== "assistant").at(-1)
                            ?.id && (
                          <button
                            type="button"
                            className="button secondary chat-retry"
                            disabled={busy}
                            onClick={() => deliver(activeId, message.id)}
                          >
                            Thử gửi lại
                          </button>
                        )}
                      {message.consultations?.length > 0 && (
                        <details className="chat-consultations">
                          <summary>
                            Tham vấn {message.consultations.length} Agent
                          </summary>
                          {message.consultations.map((item) => (
                            <div key={item.agentId}>
                              <strong>{item.name}</strong>
                              <small>{item.model}</small>
                              <p>{item.error || item.text}</p>
                            </div>
                          ))}
                        </details>
                      )}
                      {message.runId && <RunPanel runId={message.runId} />}
                    </article>
                  ))}
                  {busy && (
                    <div className="chat-working" role="status">
                      <span className="ceo-avatar">CE</span>
                      <span>
                        {mode === "execute"
                          ? "CEO và đội ngũ đang làm việc. Bạn có thể chuyển trang; tiến độ được lưu ở backend."
                          : `CEO đang xử lý yêu cầu${active?.teamIds?.length ? " cùng đội ngũ" : ""}…`}
                      </span>
                    </div>
                  )}
                </div>
              )}
              <div ref={bottom} />
            </div>
            <div className="chat-compose-wrap">
              <div
                className="chat-mode-switch"
                role="group"
                aria-label="Chế độ làm việc với CEO"
              >
                <button
                  type="button"
                  aria-pressed={mode === "execute"}
                  disabled={busy}
                  onClick={() => setMode("execute")}
                >
                  Tự thực thi
                </button>
                <button
                  type="button"
                  aria-pressed={mode === "consult"}
                  disabled={busy}
                  onClick={() => setMode("consult")}
                >
                  Chỉ trao đổi
                </button>
              </div>
              {mode === "execute" && (
                <div className="runtime-workspace">
                  <strong>
                    CEO tự phân việc · Agent đọc/sửa file và chạy test
                  </strong>
                  <span title={runtimeInfo?.workspaceRoot}>
                    {runtimeInfo?.workspaceRoot || "Đang kiểm tra workspace…"}
                  </span>
                  {(runtimeError || runtimeInfo?.workspaceError) && (
                    <p className="chat-storage-error" role="alert">
                      {runtimeError || runtimeInfo.workspaceError}{" "}
                      <button type="button" onClick={loadInfo}>
                        Kết nối lại
                      </button>
                    </p>
                  )}
                </div>
              )}
              {active?.executionError && (
                <p className="chat-storage-error" role="alert">
                  {active.executionError}
                </p>
              )}
              {mode === "consult" && (
                <details className="chat-team">
                  <summary>
                    Tham vấn đội ngũ{" "}
                    <span>{active?.teamIds?.length || 0} Agent được chọn</span>
                  </summary>
                  <p>
                    Agent được chọn sẽ phân tích yêu cầu trước khi CEO tổng hợp.
                  </p>
                  <div className="chat-team-list">
                    {agents
                      .filter((a) => a.id !== "ceo")
                      .map((a) => (
                        <div key={a.id}>
                          <label>
                            <input
                              type="checkbox"
                              checked={active?.teamIds?.includes(a.id) || false}
                              disabled={
                                !loaded ||
                                (!a.enabled &&
                                  !active?.teamIds?.includes(a.id)) ||
                                busy
                              }
                              onChange={() => toggleTeam(a.id)}
                            />
                            {a.name}
                          </label>
                          <button
                            type="button"
                            onClick={() => setConfigId(a.id)}
                            aria-label={`Cấu hình ${a.name}`}
                          >
                            {a.model || "Cấu hình"}
                            {!a.enabled && " · Tắt"}
                          </button>
                        </div>
                      ))}
                  </div>
                </details>
              )}
              {connectionError && (
                <p className="chat-storage-error" role="alert">
                  {connectionError}{" "}
                  <button type="button" onClick={load} disabled={loading}>
                    Kết nối lại
                  </button>
                </p>
              )}
              <form className="chat-composer" onSubmit={submit}>
                <label htmlFor="ceo-message" className="chat-compose-label">
                  Tin nhắn cho CEO
                </label>
                <textarea
                  id="ceo-message"
                  ref={input}
                  value={draft}
                  maxLength={12000}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Trao đổi mục tiêu với CEO…"
                  rows={3}
                  onKeyDown={(e) => {
                    if (
                      e.key === "Enter" &&
                      !e.shiftKey &&
                      !e.nativeEvent.isComposing
                    ) {
                      e.preventDefault();
                      submit();
                    }
                  }}
                />
                <div className="chat-compose-bottom">
                  <span>Enter để gửi · Shift + Enter xuống dòng</span>
                  <button
                    type="submit"
                    disabled={!draft.trim() || busy}
                    aria-label="Gửi tin nhắn cho CEO"
                    title="Gửi tin nhắn cho CEO"
                  >
                    <ArrowUp size={19} />
                  </button>
                </div>
              </form>
              <p className="chat-compose-note">
                {aiConnected
                  ? mode === "execute"
                    ? "Gửi yêu cầu sẽ cho phép đội ngũ sửa file và chạy script kiểm tra trong workspace trên. Mỗi vòng làm việc dùng một lượt AI."
                    : "Nội dung được gửi tới dịch vụ AI khi bạn bấm gửi. Mỗi Agent tham vấn dùng một lượt gọi riêng."
                  : "Cần API key trên backend để nhận phản hồi AI. Nội dung và bản nháp vẫn được lưu trên thiết bị."}
              </p>
              {storageError && (
                <p className="chat-storage-error" role="alert">
                  {storageError}
                </p>
              )}
            </div>
          </section>
        </main>
      </div>
      {configId && (
        <Dialog
          title={`Cấu hình ${agents.find((a) => a.id === configId)?.name || "Agent"}`}
          onClose={() => setConfigId(null)}
        >
          <AgentConfiguration key={configId} agentId={configId} />
        </Dialog>
      )}
    </div>
  );
}
