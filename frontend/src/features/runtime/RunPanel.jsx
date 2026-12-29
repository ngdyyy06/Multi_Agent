import { useState } from "react";
import { useRuntimeStore, finalRunStatuses } from "../../stores/runtimeStore";

export const runLabels = {
  queued: "Đang xếp hàng",
  planning: "CEO đang phân việc",
  running: "Đội ngũ đang thực hiện",
  reviewing: "CEO đang nghiệm thu",
  cancelling: "Đang dừng",
  completed: "Đã hoàn thành",
  needs_review: "Còn việc cần xử lý",
  failed: "Thực thi gặp lỗi",
  cancelled: "Đã dừng",
  interrupted: "Bị gián đoạn",
  pending: "Chờ phụ thuộc",
  blocked: "Đang vướng mắc",
};
export default function RunPanel({ runId }) {
  const run = useRuntimeStore((s) => s.runs[runId]);
  const cancel = useRuntimeStore((s) => s.cancel);
  const refresh = useRuntimeStore((s) => s.refresh);
  const [error, setError] = useState("");
  const [stopping, setStopping] = useState(false);
  if (!run)
    return (
      <div className="run-panel">
        <p>Đang tải lượt thực thi…</p>
        <button
          className="button secondary"
          onClick={() => refresh(runId).catch((e) => setError(e.message))}
        >
          Tải lại
        </button>
        {error && <p role="alert">{error}</p>}
      </div>
    );
  const done = finalRunStatuses.has(run.status);
  async function stop() {
    setStopping(true);
    setError("");
    try {
      await cancel(runId);
    } catch (e) {
      setError(e.message);
    } finally {
      setStopping(false);
    }
  }
  return (
    <section
      className={`run-panel run-${run.status}`}
      aria-label="Tiến độ thực thi của đội ngũ"
    >
      <div className="run-heading">
        <div>
          <span className="chat-eyebrow">THỰC THI DỰ ÁN</span>
          <h3>{runLabels[run.status] || run.status}</h3>
        </div>
        {!done && (
          <button
            className="button secondary"
            type="button"
            disabled={stopping || run.status === "cancelling"}
            onClick={stop}
          >
            Dừng thực thi
          </button>
        )}
      </div>
      <p className="run-workspace">{run.workspaceRoot}</p>
      {run.plan && <p className="run-plan">{run.plan}</p>}
      <ol className="run-tasks">
        {run.tasks.map((task) => (
          <li key={task.id}>
            <span className={`run-task-dot task-${task.status}`} />
            <div>
              <strong>{task.title}</strong>
              <small>
                {task.agentId} · {runLabels[task.status] || task.status}
              </small>
              {task.result && (
                <details>
                  <summary>Kết quả nhiệm vụ</summary>
                  <p>{task.result}</p>
                </details>
              )}
            </div>
          </li>
        ))}
      </ol>
      {run.error && (
        <p className="chat-storage-error" role="alert">
          {run.error}
        </p>
      )}
      <div className="run-metrics">
        <span>{run.changes.length} file thay đổi</span>
        <span>{run.checks.length} lượt kiểm tra</span>
        <span>{run.modelCalls} lượt AI</span>
      </div>
      {run.changes.length > 0 && (
        <details className="run-evidence">
          <summary>File đã thay đổi ({run.changes.length})</summary>
          {run.changes.map((change) => (
            <details key={change.path}>
              <summary>
                {change.before === null ? "Tạo" : "Sửa"} · {change.path} ·{" "}
                {change.agentId}
              </summary>
              <div className="run-file-diff">
                <div>
                  <h4>Trước</h4>
                  <pre>{change.before ?? "(File mới)"}</pre>
                </div>
                <div>
                  <h4>Sau</h4>
                  <pre>{change.after}</pre>
                </div>
              </div>
            </details>
          ))}
        </details>
      )}
      {run.checks.length > 0 && (
        <details className="run-evidence">
          <summary>Kết quả kiểm thử ({run.checks.length})</summary>
          {run.checks.map((check) => (
            <details key={check.id}>
              <summary>
                {check.passed ? "PASS" : check.aborted ? "Đã hủy" : "FAIL"} ·{" "}
                {check.command} · {check.cwd} · exit {check.exitCode ?? "—"}
              </summary>
              <pre>{check.output || "Không có output."}</pre>
              {check.revision !== run.revision && (
                <p className="chat-storage-error">
                  Kết quả có trước lần ghi file cuối; cần kiểm tra lại.
                </p>
              )}
            </details>
          ))}
        </details>
      )}
      {run.communications.length > 0 && (
        <details className="run-evidence">
          <summary>Trao đổi giữa Agent ({run.communications.length})</summary>
          {run.communications.map((message) => (
            <article key={message.id}>
              <strong>
                {message.from} → {message.to}
              </strong>
              <p>{message.text}</p>
              {message.reply && <blockquote>{message.reply}</blockquote>}
            </article>
          ))}
        </details>
      )}
      <details className="run-evidence">
        <summary>Nhật ký hoạt động ({run.events.length})</summary>
        <ol className="run-events">
          {run.events.map((event) => (
            <li key={event.id}>
              <time dateTime={event.at}>
                {new Date(event.at).toLocaleTimeString("vi-VN")}
              </time>
              <span>{event.text}</span>
            </li>
          ))}
        </ol>
      </details>
      {error && (
        <p className="chat-storage-error" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}
