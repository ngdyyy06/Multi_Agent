import { useState } from "react";
import Dialog from "../../components/Dialog";
import { agents } from "./data";
import { useDepartmentStore } from "../../stores/departmentStore";

export default function DepartmentForm({ department, onClose, onSaved }) {
  const [values, setValues] = useState({
    name: department?.name || "",
    description: department?.description || "",
    leadId: department?.leadId || "",
  });
  const [error, setError] = useState("");
  const save = useDepartmentStore((state) => state.saveDepartment);
  const update = (event) =>
    setValues({ ...values, [event.target.name]: event.target.value });
  function submit(event) {
    event.preventDefault();
    const result = save(values, department?.id);
    if (result.error) {
      setError(result.error);
      event.currentTarget.elements.name.focus();
      return;
    }
    onSaved(result.record);
  }
  const eligibleLeads = department
    ? agents.filter((agent) => agent.departmentId === department.id)
    : [];
  return (
    <Dialog
      title={department ? "Chỉnh sửa phòng ban" : "Tạo phòng ban"}
      onClose={onClose}
    >
      <p className="dialog-intro">
        Thông tin được lưu trên trình duyệt trong chế độ Demo.
      </p>
      <form onSubmit={submit} noValidate>
        <div className="field">
          <label htmlFor="department-name">
            Tên phòng ban <span aria-hidden="true">*</span>
          </label>
          <input
            autoFocus
            id="department-name"
            name="name"
            maxLength={60}
            value={values.name}
            onChange={update}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "name-error" : undefined}
            placeholder="Ví dụ: Phòng nghiên cứu"
          />
          {error && (
            <p className="field-error" id="name-error" role="alert">
              {error}
            </p>
          )}
        </div>
        <div className="field">
          <label htmlFor="department-description">Mô tả</label>
          <textarea
            id="department-description"
            name="description"
            maxLength={240}
            rows={3}
            value={values.description}
            onChange={update}
            placeholder="Phạm vi và trách nhiệm của phòng ban"
          />
          <span className="field-help">
            {values.description.length}/240 ký tự
          </span>
        </div>
        {eligibleLeads.length > 0 && (
          <div className="field">
            <label htmlFor="department-lead">Trưởng phòng</label>
            <select
              id="department-lead"
              name="leadId"
              value={values.leadId}
              onChange={update}
            >
              <option value="">Chưa chỉ định</option>
              {eligibleLeads.map((agent) => (
                <option key={agent.id} value={agent.id}>
                  {agent.name}
                </option>
              ))}
            </select>
          </div>
        )}
        {!department && (
          <p className="form-note">
            Phòng ban mới được tạo với danh sách Agent trống.
          </p>
        )}
        <div className="dialog-actions">
          <button type="button" className="button secondary" onClick={onClose}>
            Hủy bỏ
          </button>
          <button className="button primary" type="submit">
            {department ? "Lưu thay đổi" : "Tạo phòng ban"}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
