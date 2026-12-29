import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowLeft,
  ArrowUpRight,
  Building2,
  Box,
  ListChecks,
  Circle,
  Footprints,
  Network,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Search,
  Send,
  Settings2,
  UsersRound,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { agents as definitions } from "../features/departments/data";
import { officeSimulation, useOfficeStore } from "../stores/officeStore";
import OfficeErrorBoundary from "../features/office/OfficeErrorBoundary";
import Sidebar from "../components/Sidebar";
import { Link, useNavigate } from "react-router";
import { roleStyle } from "../features/office/palette";
import { collaborationFor } from "../features/office/businessFlow";
import Dialog from "../components/Dialog";
import AgentConfiguration from "../features/departments/AgentConfiguration";
import { useAgentStore } from "../stores/agentStore";

const OfficeScene = lazy(() => import("../three/scenes/OfficeScene"));
const elapsed = (seconds) =>
  `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

function AgentTable() {
  const aiAgents = useAgentStore((state) => state.agents);
  const load = useAgentStore((state) => state.load);
  useEffect(() => {
    load();
  }, [load]);
  const snapshot = useOfficeStore((state) => state.snapshot);
  const [query, setQuery] = useState("");
  const filtered = snapshot.agents.filter((agent) =>
    `${agent.name} ${agent.role}`.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <div className="office-table-view">
      <label className="office-list-search">
        <Search size={16} />
        <span className="sr-only">Tìm Agent trong văn phòng</span>
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Tìm Agent…"
        />
      </label>
      <table>
        <thead>
          <tr>
            <th>Agent</th>
            <th>Vai trò</th>
            <th>Model AI</th>
            <th>Trạng thái Demo</th>
            <th>Bàn</th>
            <th>Chi tiết</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((agent) => (
            <tr key={agent.id}>
              <td>
                <span className="office-role-pill" style={roleStyle(agent.id)}>
                  {agent.name}
                </span>
              </td>
              <td>{agent.role}</td>
              <td>
                {aiAgents.find((a) => a.id === agent.id)?.model ||
                  "Chưa cấu hình"}
              </td>
              <td>{agent.label}</td>
              <td>{agent.desk}</td>
              <td>
                <button
                  className="icon-button"
                  aria-label={`Chọn ${agent.name}`}
                  onClick={() =>
                    useOfficeStore.getState().selectAgent(agent.id)
                  }
                >
                  <ArrowUpRight size={16} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function AgentPanel({ agent }) {
  const aiAgent = useAgentStore((s) => s.agents.find((a) => a.id === agent.id));
  const [target, setTarget] = useState("meeting");
  const definition = definitions.find((item) => item.id === agent.id);
  const busy = useOfficeStore(
    (state) => state.snapshot.workflow?.status === "running",
  );
  return (
    <div className="office-detail" key={agent.id} style={roleStyle(agent.id)}>
      <div className="office-panel-heading">
        <span>Agent được chọn</span>
        <button
          className="icon-button"
          aria-label="Bỏ chọn Agent"
          onClick={() => useOfficeStore.getState().selectAgent(null)}
        >
          <X size={16} />
        </button>
      </div>
      <div className="office-profile">
        <span className="office-profile-initials">{agent.initials}</span>
        <h2>{agent.name}</h2>
        <p>{agent.role}</p>
        <span className="office-state-label">
          <Circle size={6} fill="currentColor" />
          {agent.label}
        </span>
      </div>
      <dl className="office-agent-fields">
        <div>
          <dt>Phòng ban</dt>
          <dd>{agent.id === "ceo" ? "Ban điều hành" : "Phòng kỹ thuật"}</dd>
        </div>
        <div>
          <dt>Bàn làm việc</dt>
          <dd>{agent.desk}</dd>
        </div>
        <div>
          <dt>Model AI</dt>
          <dd>
            {aiAgent?.model || "Chưa cấu hình"}
            {aiAgent?.model && (aiAgent.enabled ? "" : " · Tắt")}
          </dd>
        </div>
        <div>
          <dt>Quãng đường Demo</dt>
          <dd>{agent.distanceWalked.toFixed(1)} m</dd>
        </div>
      </dl>
      <div className="office-current-task">
        <h3>Hoạt động hiện tại</h3>
        <p>{agent.currentTask}</p>
      </div>
      <div className="office-move-control">
        <label htmlFor="agent-destination">Di chuyển đến</label>
        <div>
          <select
            id="agent-destination"
            disabled={busy}
            value={target}
            onChange={(event) => setTarget(event.target.value)}
          >
            <option value="meeting">Khu trao đổi</option>
            <option value="rest">Khu nghỉ</option>
            {definitions
              .filter((item) => collaborationFor(agent.id, item.id))
              .map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
          </select>
          <button
            className="icon-button"
            disabled={busy}
            aria-label="Di chuyển Agent"
            title="Di chuyển Agent"
            onClick={() => {
              officeSimulation.setAutoplay(false);
              officeSimulation.requestTravel(agent.id, target);
            }}
          >
            <Footprints size={17} />
          </button>
        </div>
      </div>
      <p className="office-routing-note">
        {busy
          ? "Đang chạy luồng Demo. Di chuyển theo bước nhiệm vụ."
          : "Đối tác trao đổi được chọn theo vai trò. Agent chờ nếu đối tác chưa ở bàn."}
      </p>
      <div className="office-agent-actions">
        <button
          className="button secondary"
          onClick={() => officeSimulation.pauseAgent(agent.id)}
        >
          {agent.paused ? <Play size={14} /> : <Pause size={14} />}
          {agent.paused ? "Tiếp tục" : "Tạm dừng"}
        </button>
        <button
          className="button secondary"
          disabled={busy}
          onClick={() => {
            officeSimulation.setAutoplay(false);
            officeSimulation.requestTravel(agent.id, "home", {
              autoReturn: false,
            });
          }}
        >
          <ArrowLeft size={14} />
          Về bàn
        </button>
      </div>
      <div className="office-responsibilities">
        <h3>Vai trò chuyên môn</h3>
        <p>{definition.responsibilities[0]}</p>
      </div>
      <AgentConfiguration agentId={agent.id} />
      <p className="office-panel-note">
        Chuyển động thuộc mô phỏng. Tiến độ AI, thay đổi file và log kiểm thử
        thật được theo dõi tại Home.
      </p>
    </div>
  );
}

function EventText({ text }) {
  const names = definitions
    .map((agent) => agent.name)
    .sort((a, b) => b.length - a.length);
  const pieces = text.split(new RegExp(`(${names.join("|")})`, "g"));
  return pieces.map((piece, index) => {
    const agent = definitions.find((item) => item.name === piece);
    return agent ? (
      <span
        key={index}
        className="office-role-pill"
        style={roleStyle(agent.id)}
      >
        {piece}
      </span>
    ) : (
      piece
    );
  });
}

function OverviewPanel() {
  const snapshot = useOfficeStore((state) => state.snapshot);
  const moving = snapshot.agents.filter((agent) =>
    ["walking", "standingUp", "sittingDown"].includes(agent.animation),
  ).length;
  const paused = snapshot.agents.filter((agent) => agent.paused).length;
  return (
    <>
      <section className="office-summary">
        <div className="office-panel-heading">
          <h2>Đội ngũ trong văn phòng</h2>
          <UsersRound size={16} />
        </div>
        <div className="office-summary-metrics">
          <div>
            <strong>{String(snapshot.agents.length).padStart(2, "0")}</strong>
            <span>Agent</span>
          </div>
          <div>
            <strong>{String(moving).padStart(2, "0")}</strong>
            <span>Di chuyển</span>
          </div>
          <div>
            <strong>{String(paused).padStart(2, "0")}</strong>
            <span>Tạm dừng</span>
          </div>
        </div>
        <div className="office-summary-dept">
          <Building2 size={15} />
          <span>Ban điều hành & Phòng kỹ thuật</span>
        </div>
      </section>
      <section className="office-activity">
        <div className="office-panel-heading">
          <h2>Hoạt động mô phỏng</h2>
          <Activity size={16} />
        </div>
        <ol>
          {snapshot.events.slice(0, 3).map((event) => (
            <li key={event.id} style={roleStyle(event.agentId)}>
              <span className="office-event-marker" />
              <div>
                <p>
                  <EventText text={event.text} />
                </p>
                <time>{elapsed(event.time)}</time>
              </div>
            </li>
          ))}
        </ol>
      </section>
      <section className="office-workflow office-management-note">
        <div className="office-panel-heading">
          <h2>Điều phối cùng CEO</h2>
        </div>
        <p>
          Trao đổi yêu cầu và mục tiêu với CEO tại Home. Tại đây, bạn theo dõi
          và quản lý đội ngũ Agent.
        </p>
        <Link to="/" className="button secondary">
          Mở Home
          <ArrowUpRight size={15} />
        </Link>
      </section>
    </>
  );
}

export default function OfficePage({ initialView = "office" }) {
  const navigate = useNavigate();
  const snapshot = useOfficeStore((state) => state.snapshot);
  const selectedId = useOfficeStore((state) => state.selectedId);
  const quality = useOfficeStore((state) => state.quality);
  const renderError = useOfficeStore((state) => state.renderError);
  const view = initialView;
  const [settings, setSettings] = useState(false);
  const scene = useMemo(() => <OfficeScene />, []);
  const selectedAgent = snapshot.agents.find(
    (agent) => agent.id === selectedId,
  );
  useEffect(() => {
    if (view === "table" || renderError) officeSimulation.setRunning(false);
  }, [view, renderError, snapshot.running]);
  useEffect(() => {
    document.title = "Văn phòng Agent · Duy Nguyen";
  }, []);
  const fallback = (
    <div className="office-fallback">
      <h2>Đang dùng chế độ danh sách</h2>
      <p role="alert">{renderError || "Trình duyệt không thể dựng WebGL."}</p>
      <button
        className="button secondary office-retry"
        onClick={() => useOfficeStore.getState().setRenderError(null)}
      >
        Thử lại văn phòng 3D
      </button>
      <AgentTable />
    </div>
  );
  return (
    <div className="app-shell office-app office-reference-layout">
      <a className="skip-link" href="#office-main">
        Đến văn phòng
      </a>
      <Sidebar onSettings={() => setSettings(true)} />
      <div className="app-content">
        <header className="app-header office-header">
          <div className="office-header-title">
            <div>
              <h1>Văn phòng Agent</h1>
              <span className="office-product-badge">Duy Nguyen</span>
            </div>
            <p>Đội ngũ của bạn, cùng làm việc trong một không gian.</p>
          </div>
          <div className="header-end">
            <span className="demo-label">Văn phòng mô phỏng</span>
          </div>
        </header>

        <main id="office-main" className="office-page">
          <div className="office-main-grid">
            <div className="office-main-column">
              <div className="office-stage">
                <div className="office-stage-top">
                  <div className="office-view-switch">
                    <button
                      aria-pressed={view === "office"}
                      onClick={() => navigate("/van-phong")}
                    >
                      Văn phòng 3D
                    </button>
                    <button
                      aria-pressed={view === "table"}
                      onClick={() => navigate("/agents")}
                    >
                      Danh sách Agent
                    </button>
                  </div>
                  <label className="office-quality">
                    <span className="sr-only">Chất lượng đồ họa</span>
                    <select
                      id="office-quality"
                      value={quality}
                      disabled={Boolean(renderError)}
                      onChange={(event) =>
                        useOfficeStore.getState().setQuality(event.target.value)
                      }
                    >
                      <option value="low">Thấp</option>
                      <option value="medium">Trung bình</option>
                      <option value="high">Cao</option>
                    </select>
                  </label>
                </div>
                {view === "office" ? (
                  <OfficeErrorBoundary
                    key={renderError ? "error" : "office"}
                    fallback={fallback}
                  >
                    {renderError ? (
                      fallback
                    ) : (
                      <Suspense
                        fallback={
                          <div className="office-loading">
                            <Building2 size={28} />
                            <span>Đang dựng văn phòng 3D…</span>
                          </div>
                        }
                      >
                        {scene}
                      </Suspense>
                    )}
                  </OfficeErrorBoundary>
                ) : (
                  <AgentTable />
                )}
                {view === "office" && !renderError && (
                  <>
                    <button
                      className="office-scene-label"
                      aria-label={
                        snapshot.running
                          ? "Tạm dừng mô phỏng"
                          : "Tiếp tục mô phỏng"
                      }
                      title={
                        snapshot.running
                          ? "Bấm để tạm dừng mô phỏng"
                          : "Bấm để tiếp tục mô phỏng"
                      }
                      onClick={() =>
                        officeSimulation.setRunning(!snapshot.running)
                      }
                    >
                      <span
                        className={`office-live-dot ${snapshot.running ? "" : "stopped"}`}
                      />
                      <span>
                        {snapshot.running ? "Đang mô phỏng" : "Đã tạm dừng"}
                      </span>
                      <span>·</span>
                      <span>{elapsed(snapshot.time)}</span>
                    </button>
                    <div
                      className="office-camera-tools"
                      role="toolbar"
                      aria-label="Thu phóng văn phòng"
                    >
                      <button
                        className="icon-button"
                        aria-label="Phóng to"
                        title="Phóng to"
                        onClick={() => useOfficeStore.getState().camera("in")}
                      >
                        <ZoomIn size={20} />
                      </button>
                      <button
                        className="icon-button"
                        aria-label="Thu nhỏ"
                        title="Thu nhỏ"
                        onClick={() => useOfficeStore.getState().camera("out")}
                      >
                        <ZoomOut size={20} />
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
            <aside
              className={`office-side-panel ${selectedAgent ? "has-selection" : ""}`}
              aria-label="Thông tin văn phòng"
            >
              {selectedAgent ? (
                <AgentPanel key={selectedAgent.id} agent={selectedAgent} />
              ) : (
                <OverviewPanel />
              )}
            </aside>
          </div>
        </main>
        {settings && (
          <Dialog title="Thiết lập mô phỏng" onClose={() => setSettings(false)}>
            <div className="office-settings-content">
              <p className="dialog-intro">
                Góc nhìn cố định. Dùng nút + / − trong văn phòng để thu phóng.
              </p>
              <div className="office-play-controls">
                <button
                  className="button secondary"
                  disabled={view !== "office" || Boolean(renderError)}
                  aria-label={
                    snapshot.running ? "Tạm dừng mô phỏng" : "Tiếp tục mô phỏng"
                  }
                  onClick={() => officeSimulation.setRunning(!snapshot.running)}
                >
                  {snapshot.running ? <Pause size={15} /> : <Play size={15} />}{" "}
                  {snapshot.running ? "Tạm dừng" : "Tiếp tục"}
                </button>
                <button
                  className="button secondary"
                  aria-label="Khởi động lại mô phỏng"
                  onClick={() => {
                    officeSimulation.reset();
                    useOfficeStore.getState().selectAgent(null);
                  }}
                >
                  <RotateCcw size={15} />
                  Khởi động lại
                </button>
              </div>
              <label className="office-settings-speed">
                Tốc độ mô phỏng
                <select
                  value={snapshot.speed}
                  onChange={(event) =>
                    officeSimulation.setSpeed(Number(event.target.value))
                  }
                >
                  <option value="0.5">0.5×</option>
                  <option value="1">1×</option>
                  <option value="1.5">1.5×</option>
                </select>
              </label>
              <label className="office-autoplay">
                <input
                  type="checkbox"
                  checked={snapshot.autoplay}
                  disabled={snapshot.workflow?.status === "running"}
                  onChange={(event) =>
                    officeSimulation.setAutoplay(event.target.checked)
                  }
                />
                <span>Tự động trao đổi theo vai trò</span>
              </label>
            </div>
          </Dialog>
        )}
      </div>
    </div>
  );
}
