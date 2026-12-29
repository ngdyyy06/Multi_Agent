import { useState } from "react";
import {
  ArrowDownAZ,
  ArrowUpRight,
  Building2,
  Check,
  ChevronDown,
  ChevronRight,
  Circle,
  LayoutGrid,
  ListFilter,
  Network,
  Pencil,
  Plus,
  Search,
  UsersRound,
  X,
} from "lucide-react";
import { agents, normalizeText } from "../features/departments/data";
import { useDepartmentStore } from "../stores/departmentStore";
import AgentDetail from "../features/departments/AgentDetail";
import DepartmentForm from "../features/departments/DepartmentForm";
import OrganizationChart from "../features/departments/OrganizationChart";

export default function DepartmentsPage() {
  const departments = useDepartmentStore((state) => state.departments);
  const [activeId, setActiveId] = useState("all");
  const [view, setView] = useState("members");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [form, setForm] = useState(null);
  const [message, setMessage] = useState("");
  const activeDepartment = departments.find(
    (department) => department.id === activeId,
  );
  const activeMembers = agents.filter(
    (agent) => activeId === "all" || agent.departmentId === activeId,
  );
  let filteredAgents = activeMembers.filter((agent) => {
    const department = departments.find(
      (item) => item.id === agent.departmentId,
    );
    return (
      normalizeText(
        `${agent.name} ${agent.role} ${department?.name || ""} ${agent.desk}`,
      ).includes(normalizeText(query)) &&
      (status === "all" || agent.status === status)
    );
  });
  if (sort)
    filteredAgents = [...filteredAgents].sort((first, second) =>
      first.name.localeCompare(second.name, "vi"),
    );
  function selectDepartment(id) {
    setActiveId(id);
    setQuery("");
    setStatus("all");
    setView("members");
  }
  function navigateTabs(event) {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    let next = "members";
    if (event.key === "End") {
      next = "organization";
    } else if (event.key !== "Home" && view === "members") {
      next = "organization";
    }
    setView(next);
    document.getElementById(`${next}-tab`)?.focus();
  }

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Đến nội dung chính
      </a>
      <aside
        className="menu-reserve"
        aria-label="Khoảng trống dành cho thanh menu"
      />
      <div className="app-content">
        <header className="app-header">
          <div className="breadcrumb">
            <span className="workspace-logo">
              <Building2 size={16} />
            </span>
            <span>Agent Office</span>
            <ChevronRight size={14} />
            <strong>Phòng ban</strong>
          </div>
          <div className="header-end">
            <span className="demo-label">
              <span />
              Chế độ Demo
            </span>
            <span className="header-divider" />
            <span className="user-avatar" aria-label="Tài khoản Giám đốc">
              GĐ
            </span>
          </div>
        </header>
        <main id="main-content" className="page-content">
          <div className="page-heading">
            <div>
              <div className="eyebrow">
                <span />
                Không gian tổ chức
              </div>
              <h1>Phòng ban</h1>
              <p>Quản lý cơ cấu tổ chức và đội ngũ AI Agent của bạn.</p>
            </div>
            <button className="button primary" onClick={() => setForm({})}>
              <Plus size={17} />
              Tạo phòng ban
            </button>
          </div>
          <div className="overview-strip" aria-label="Tổng quan tổ chức">
            <div>
              <span className="metric-icon">
                <Building2 size={19} />
              </span>
              <span>
                <span className="metric-label">Phòng ban</span>
                <strong>{String(departments.length).padStart(2, "0")}</strong>
              </span>
            </div>
            <div>
              <span className="metric-icon">
                <UsersRound size={19} />
              </span>
              <span>
                <span className="metric-label">Tổng số Agent</span>
                <strong>{String(agents.length).padStart(2, "0")}</strong>
              </span>
            </div>
            <div>
              <span className="metric-icon">
                <Circle size={18} />
              </span>
              <span>
                <span className="metric-label">Agent sẵn sàng</span>
                <strong>
                  {String(
                    agents.filter((agent) => agent.status === "ready").length,
                  ).padStart(2, "0")}
                  <small>/ {String(agents.length).padStart(2, "0")}</small>
                </strong>
              </span>
            </div>
          </div>
          <div className="view-toolbar">
            <div
              className="view-tabs"
              role="tablist"
              aria-label="Chế độ xem phòng ban"
              onKeyDown={navigateTabs}
            >
              <button
                id="members-tab"
                role="tab"
                tabIndex={view === "members" ? 0 : -1}
                aria-selected={view === "members"}
                aria-controls="department-panel"
                onClick={() => setView("members")}
              >
                <LayoutGrid size={16} />
                Danh sách phòng ban
              </button>
              <button
                id="organization-tab"
                role="tab"
                tabIndex={view === "organization" ? 0 : -1}
                aria-selected={view === "organization"}
                aria-controls="department-panel"
                onClick={() => setView("organization")}
              >
                <Network size={16} />
                Cơ cấu tổ chức
              </button>
            </div>
            <span className="local-note">Dữ liệu lưu trên thiết bị</span>
          </div>
          <div
            id="department-panel"
            role="tabpanel"
            aria-labelledby={
              view === "members" ? "members-tab" : "organization-tab"
            }
          >
            {view === "members" ? (
              <div className="department-workspace">
                <nav
                  className="department-index"
                  aria-label="Danh sách phòng ban"
                >
                  <div className="index-heading">
                    <span className="index-title">Phòng ban</span>
                    <span>{departments.length}</span>
                  </div>
                  <button
                    className={`department-option all-option ${activeId === "all" ? "selected" : ""}`}
                    onClick={() => selectDepartment("all")}
                    aria-current={activeId === "all" ? "true" : undefined}
                  >
                    <span className="department-symbol">
                      <LayoutGrid size={18} />
                    </span>
                    <span>
                      <strong>Tất cả phòng ban</strong>
                      <small>Toàn bộ tổ chức</small>
                    </span>
                    <span className="count">{agents.length}</span>
                  </button>
                  <div className="department-options">
                    {departments.map((department) => (
                      <button
                        key={department.id}
                        className={`department-option ${activeId === department.id ? "selected" : ""}`}
                        onClick={() => selectDepartment(department.id)}
                        aria-current={
                          activeId === department.id ? "true" : undefined
                        }
                      >
                        <span className="department-symbol">
                          <Building2 size={18} />
                        </span>
                        <span>
                          <strong>{department.name}</strong>
                          <small>
                            {agents.find(
                              (agent) => agent.id === department.leadId,
                            )?.name || "Chưa có trưởng phòng"}
                          </small>
                        </span>
                        <span className="count">
                          {
                            agents.filter(
                              (agent) => agent.departmentId === department.id,
                            ).length
                          }
                        </span>
                      </button>
                    ))}
                  </div>
                  <button
                    className="add-department"
                    onClick={() => setForm({})}
                  >
                    <Plus size={15} />
                    Thêm phòng ban
                  </button>
                  <div className="index-footnote">
                    <Network size={18} />
                    <p>Các Agent được tổ chức theo phạm vi và trách nhiệm.</p>
                  </div>
                </nav>
                <section
                  className="members-panel"
                  aria-labelledby="members-title"
                >
                  <div className="members-heading">
                    <div>
                      <div className="section-label">
                        {activeDepartment
                          ? "Thông tin phòng ban"
                          : "Đội ngũ của bạn"}
                      </div>
                      <div className="members-title-row">
                        <h2 id="members-title">
                          {activeDepartment?.name || "Tất cả Agent"}
                        </h2>
                        <span className="count">{activeMembers.length}</span>
                      </div>
                      <p>
                        {activeDepartment?.description ||
                          (activeDepartment
                            ? "Chưa có mô tả phòng ban."
                            : "Các vai trò cùng phối hợp trong Agent Office.")}
                      </p>
                    </div>
                    {activeDepartment && (
                      <button
                        className="icon-button"
                        aria-label="Chỉnh sửa phòng ban"
                        onClick={() =>
                          setForm({ department: activeDepartment })
                        }
                      >
                        <Pencil size={16} />
                      </button>
                    )}
                  </div>
                  <div className="table-toolbar">
                    <label className="search-field">
                      <Search size={16} />
                      <span className="sr-only">Tìm kiếm Agent</span>
                      <input
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder="Tìm tên, vai trò hoặc bàn làm việc..."
                      />
                      {query && (
                        <button
                          aria-label="Xóa tìm kiếm"
                          onClick={() => setQuery("")}
                        >
                          <X size={14} />
                        </button>
                      )}
                    </label>
                    <label className="status-filter">
                      <ListFilter size={15} />
                      <span className="sr-only">Lọc trạng thái</span>
                      <select
                        value={status}
                        onChange={(event) => setStatus(event.target.value)}
                      >
                        <option value="all">Mọi trạng thái</option>
                        <option value="ready">Sẵn sàng</option>
                        <option value="paused">Tạm dừng</option>
                      </select>
                      <ChevronDown size={13} />
                    </label>
                    <button
                      className={`icon-button sort-button ${sort ? "active" : ""}`}
                      onClick={() => setSort(!sort)}
                      aria-label="Sắp xếp tên Agent A đến Z"
                      aria-pressed={sort}
                      title="Sắp xếp tên A–Z"
                    >
                      <ArrowDownAZ size={18} />
                    </button>
                  </div>
                  <div className="table-container">
                    <table>
                      <thead>
                        <tr>
                          <th scope="col">Agent</th>
                          <th scope="col">Phòng ban</th>
                          <th scope="col">Trạng thái</th>
                          <th scope="col" className="desk-column">
                            Bàn làm việc
                          </th>
                          <th scope="col">
                            <span className="sr-only">Chi tiết</span>
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredAgents.map((agent) => (
                          <tr key={agent.id}>
                            <td>
                              <button
                                className="agent-name"
                                onClick={() => setSelectedAgent(agent)}
                              >
                                <span className={`avatar avatar-${agent.id}`}>
                                  {agent.initials}
                                </span>
                                <span>
                                  <strong>
                                    {agent.name}
                                    {departments.some(
                                      (department) =>
                                        department.leadId === agent.id,
                                    ) && (
                                      <span
                                        className="lead-dot"
                                        title="Trưởng phòng"
                                      />
                                    )}
                                  </strong>
                                  <small>{agent.role}</small>
                                </span>
                              </button>
                            </td>
                            <td>
                              <span className="department-cell">
                                {departments.find(
                                  (department) =>
                                    department.id === agent.departmentId,
                                )?.name || "Chưa phân công"}
                              </span>
                            </td>
                            <td>
                              <span className="status">
                                <Circle size={6} fill="currentColor" />
                                Sẵn sàng
                              </span>
                            </td>
                            <td className="desk-column">
                              <span className="desk-id">{agent.desk}</span>
                            </td>
                            <td>
                              <button
                                className="icon-button row-action"
                                aria-label={`Xem ${agent.name}`}
                                onClick={() => setSelectedAgent(agent)}
                              >
                                <ArrowUpRight size={16} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {filteredAgents.length === 0 && (
                      <div className="empty-state">
                        <UsersRound size={27} />
                        <h3>
                          {activeMembers.length === 0
                            ? "Chưa có Agent trong phòng ban"
                            : "Không tìm thấy Agent"}
                        </h3>
                        <p>
                          {activeMembers.length === 0
                            ? "Phòng ban đã sẵn sàng để phân công Agent ở bước tiếp theo."
                            : "Thử từ khóa khác hoặc điều chỉnh bộ lọc trạng thái."}
                        </p>
                        {activeMembers.length > 0 && (
                          <button
                            className="button secondary"
                            onClick={() => {
                              setQuery("");
                              setStatus("all");
                            }}
                          >
                            Xóa bộ lọc
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="table-footer">
                    <span>
                      Hiển thị <strong>{filteredAgents.length}</strong> /{" "}
                      {activeMembers.length} Agent
                    </span>
                    <span>
                      <span className="legend-dot" />
                      Trưởng phòng
                    </span>
                  </div>
                </section>
              </div>
            ) : (
              <OrganizationChart
                departments={departments}
                onSelectAgent={setSelectedAgent}
                onSelectDepartment={selectDepartment}
              />
            )}
          </div>
          <footer className="page-footer">
            <span>
              Agent Office<span className="footer-slash">/</span>Phòng ban
            </span>
            <span>Phiên bản giao diện · Chưa kết nối hệ thống AI</span>
          </footer>
        </main>
        {message && (
          <div className="toast" role="status">
            <Check size={17} />
            <span>{message}</span>
            <button
              className="icon-button"
              aria-label="Đóng thông báo"
              onClick={() => setMessage("")}
            >
              <X size={15} />
            </button>
          </div>
        )}
        {form && (
          <DepartmentForm
            department={form.department}
            onClose={() => setForm(null)}
            onSaved={(department) => {
              setForm(null);
              selectDepartment(department.id);
              setMessage(
                form.department
                  ? "Đã lưu thay đổi phòng ban trên thiết bị."
                  : "Đã tạo phòng ban trên thiết bị.",
              );
            }}
          />
        )}
        {selectedAgent && (
          <AgentDetail
            agent={selectedAgent}
            department={departments.find(
              (department) => department.id === selectedAgent.departmentId,
            )}
            onClose={() => setSelectedAgent(null)}
          />
        )}
      </div>
    </div>
  );
}
