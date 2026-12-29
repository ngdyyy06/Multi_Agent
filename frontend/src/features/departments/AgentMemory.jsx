import { useState } from "react";
import { api } from "../../stores/agentStore";

export default function AgentMemory({ agentId }) {
  const [entries, setEntries] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  async function load() {
    setLoading(true);
    setError("");
    try {
      setEntries((await api(`/api/agents/${agentId}/memory`)).entries);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }
  return (
    <details
      className="agent-memory"
      onToggle={(e) => {
        if (e.currentTarget.open && entries === null && !loading) load();
      }}
    >
      <summary>Bộ nhớ riêng của Agent</summary>
      <p>
        Ghi chú và kết quả đã lưu cho workspace hiện tại, được dùng lại trong
        những lượt thực thi sau.
      </p>
      {loading && <p role="status">Đang tải bộ nhớ…</p>}
      {error && (
        <p role="alert" className="chat-storage-error">
          {error}
        </p>
      )}
      {entries?.length === 0 && <p>Agent chưa có bộ nhớ cho dự án này.</p>}
      <div className="agent-memory-list">
        {entries
          ?.slice()
          .reverse()
          .map((entry) => (
            <article key={entry.id}>
              <time dateTime={entry.createdAt}>
                {new Date(entry.createdAt).toLocaleString("vi-VN")}
              </time>
              <p>{entry.note}</p>
            </article>
          ))}
      </div>
      <button
        className="button secondary"
        type="button"
        onClick={load}
        disabled={loading}
      >
        Tải lại bộ nhớ
      </button>
    </details>
  );
}
