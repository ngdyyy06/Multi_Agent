import { useState } from "react";
import Dialog from "../../components/Dialog";
import { officeSimulation } from "../../stores/officeStore";

export default function DemoTaskForm({ onClose }) {
  const [title, setTitle] = useState("Xây dựng giao diện đăng nhập");
  const [error, setError] = useState("");
  return (
    <Dialog title="Giao nhiệm vụ Demo" onClose={onClose}>
      <p className="dialog-intro">
        Xem CEO tiếp nhận, Tech Lead điều phối và các Agent mô phỏng làm việc.
        Chế độ này không gọi AI hoặc tạo mã nguồn thật.
      </p>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (!title.trim()) {
            setError("Nhập nội dung nhiệm vụ Demo.");
            event.currentTarget.querySelector("textarea")?.focus();
            return;
          }
          if (!officeSimulation.startWorkflow(title)) {
            setError(
              "Đang có một nhiệm vụ Demo. Chờ mô phỏng hiện tại kết thúc.",
            );
            return;
          }
          officeSimulation.setAutoplay(false);
          officeSimulation.setRunning(true);
          onClose();
        }}
      >
        <div className="field">
          <label htmlFor="demo-task">Nhiệm vụ</label>
          <textarea
            autoFocus
            id="demo-task"
            rows={3}
            value={title}
            maxLength={200}
            onChange={(event) => setTitle(event.target.value)}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "demo-error" : undefined}
          />
          {error && (
            <p id="demo-error" className="field-error" role="alert">
              {error}
            </p>
          )}
        </div>
        <div className="office-demo-flow">
          CEO → Tech Lead → Frontend / Backend / Database → Code Review → QA →
          DevOps → Tech Lead → CEO
        </div>
        <div className="dialog-actions">
          <button className="button secondary" type="button" onClick={onClose}>
            Hủy bỏ
          </button>
          <button className="button primary" type="submit">
            Bắt đầu mô phỏng
          </button>
        </div>
      </form>
    </Dialog>
  );
}
