import { useEffect, useState } from "react";
import { useAgentStore } from "../../stores/agentStore";
import AgentMemory from "./AgentMemory";

export default function AgentConfiguration({ agentId }) {
  const {
    agents,
    load,
    save,
    loaded,
    loading,
    error: loadError,
    aiConnected,
  } = useAgentStore();
  const agent = agents.find((a) => a.id === agentId);
  const [values, setValues] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  useEffect(() => {
    load();
  }, [load]);
  useEffect(() => {
    setValues(
      agent
        ? {
            model: agent.model,
            instructions: agent.instructions,
            enabled: agent.enabled,
          }
        : null,
    );
  }, [agent]);
  if (!values) return null;
  function change(key, value) {
    setValues((v) => ({ ...v, [key]: value }));
    setSuccess(false);
  }
  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess(false);
    try {
      await save(agentId, values);
      setSuccess(true);
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }
  return (
    <form className="agent-configuration" onSubmit={submit}>
      <h3>Gắn AI cho Agent</h3>
      <p className="agent-config-note">
        Mỗi nhân vật dùng model và chỉ dẫn riêng. Kết nối qua dịch vụ AI cấu
        hình trên backend.
      </p>
      {loadError && (
        <p role="alert" className="chat-storage-error">
          {loadError}{" "}
          <button type="button" className="button secondary" onClick={load}>
            Kết nối lại
          </button>
        </p>
      )}
      <fieldset disabled={!loaded || loading || saving}>
        <label className="agent-toggle">
          <input
            type="checkbox"
            checked={values.enabled}
            onChange={(e) => change("enabled", e.target.checked)}
          />
          Bật Agent này
        </label>
        <label>
          Model AI
          <input
            required
            maxLength={120}
            value={values.model}
            placeholder="Ví dụ: gpt-4.1-mini"
            onChange={(e) => change("model", e.target.value)}
          />
        </label>
        <label>
          Chỉ dẫn cho Agent
          <textarea
            required
            rows={6}
            maxLength={8000}
            value={values.instructions}
            onChange={(e) => change("instructions", e.target.value)}
          />
        </label>
        <button className="button primary" type="submit">
          {saving ? "Đang lưu…" : "Lưu cấu hình AI"}
        </button>
      </fieldset>
      {!aiConnected && loaded && (
        <p className="agent-config-note">
          Chưa có API key. Thêm AI_API_KEY trong backend/.env rồi khởi động lại
          backend.
        </p>
      )}
      {error && (
        <p role="alert" className="chat-storage-error">
          {error}
        </p>
      )}
      {success && (
        <p role="status" className="agent-config-success">
          Đã lưu cấu hình cho {agent.name}.
        </p>
      )}
      <AgentMemory key={agentId} agentId={agentId} />
    </form>
  );
}
