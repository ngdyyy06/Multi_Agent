import {
  BriefcaseBusiness,
  Building2,
  Circle,
  Cpu,
  Monitor,
  ShieldCheck,
} from "lucide-react";
import Dialog from "../../components/Dialog";
import AgentConfiguration from "./AgentConfiguration";

export default function AgentDetail({ agent, department, onClose }) {
  return (
    <Dialog title="Chi tiết Agent" className="agent-dialog" onClose={onClose}>
      <div className="agent-profile">
        <span className="avatar large">{agent.initials}</span>
        <h3>{agent.name}</h3>
        <p>{agent.role}</p>
        <span className="status">
          <Circle size={7} fill="currentColor" /> Sẵn sàng
        </span>
      </div>
      <dl className="detail-list">
        <div>
          <dt>
            <Building2 size={15} />
            Phòng ban
          </dt>
          <dd>{department?.name || "Chưa phân công"}</dd>
        </div>
        <div>
          <dt>
            <Monitor size={15} />
            Bàn làm việc
          </dt>
          <dd className="mono">{agent.desk}</dd>
        </div>
        <div>
          <dt>
            <Cpu size={15} />
            Model AI
          </dt>
          <dd>Thiết lập bên dưới</dd>
        </div>
        <div>
          <dt>
            <ShieldCheck size={15} />
            Môi trường
          </dt>
          <dd>Demo · Dữ liệu cục bộ</dd>
        </div>
      </dl>
      <div className="responsibilities">
        <h3>
          <BriefcaseBusiness size={16} /> Phạm vi trách nhiệm
        </h3>
        <ul>
          {agent.responsibilities.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
      <p className="detail-note">
        Agent có bộ nhớ riêng và công cụ đọc/sửa code, kiểm thử trong chế độ tự
        thực thi. Chuyển động văn phòng là mô phỏng độc lập.
      </p>
      <AgentConfiguration agentId={agent.id} />
    </Dialog>
  );
}
