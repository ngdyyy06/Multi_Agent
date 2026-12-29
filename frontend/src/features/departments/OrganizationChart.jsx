import { ArrowDown, Building2, Crown, UsersRound } from "lucide-react";
import { agents } from "./data";

export default function OrganizationChart({
  departments,
  onSelectAgent,
  onSelectDepartment,
}) {
  return (
    <div className="organization" aria-label="Sơ đồ cơ cấu tổ chức">
      <div className="director">
        <span className="org-icon">
          <Crown size={19} />
        </span>
        <div>
          <strong>Giám đốc</strong>
          <span>Người điều hành</span>
        </div>
      </div>
      <div className="org-connector">
        <ArrowDown size={18} />
      </div>
      <div className="org-departments">
        {departments.map((department) => {
          const members = agents.filter(
            (agent) => agent.departmentId === department.id,
          );
          const lead = members.find((agent) => agent.id === department.leadId);
          return (
            <section className="org-department" key={department.id}>
              <button
                className="org-department-title"
                onClick={() => onSelectDepartment(department.id)}
              >
                <Building2 size={18} />
                <strong>{department.name}</strong>
                <span>{members.length}</span>
              </button>
              <p>{department.description || "Chưa có mô tả phòng ban."}</p>
              <div className="org-members">
                {lead && (
                  <button
                    className="org-member org-lead"
                    aria-label={`${lead.name}, Trưởng phòng`}
                    onClick={() => onSelectAgent(lead)}
                  >
                    <span className="avatar" aria-hidden="true">
                      {lead.initials}
                    </span>
                    <span>
                      <strong>{lead.name}</strong>
                      <small>Trưởng phòng</small>
                    </span>
                    <UsersRound size={15} />
                  </button>
                )}
                {members
                  .filter((agent) => agent.id !== lead?.id)
                  .map((agent) => (
                    <button
                      className="org-member"
                      aria-label={`Xem ${agent.name}`}
                      key={agent.id}
                      onClick={() => onSelectAgent(agent)}
                    >
                      <span className="avatar" aria-hidden="true">
                        {agent.initials}
                      </span>
                      <span>
                        <strong>{agent.name}</strong>
                        <small>{agent.role}</small>
                      </span>
                    </button>
                  ))}
                {members.length === 0 && (
                  <div className="org-empty">Chưa có Agent được phân công.</div>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
