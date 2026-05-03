import React, { useEffect, useState } from "react";
import ReactDOM from "react-dom/client";
import * as SDK from "azure-devops-extension-sdk";
import { loadSettings, saveSettings } from "../services/settings";
import { ExtensionSettings } from "../types";

const FIELD: React.CSSProperties = { marginBottom: 20 };
const LABEL: React.CSSProperties = { display: "block", fontSize: 13, fontWeight: 600, color: "#24292e", marginBottom: 6 };
const INPUT: React.CSSProperties = {
  width: "100%", padding: "8px 10px", border: "1px solid #e1e4e8",
  borderRadius: 4, fontSize: 14, color: "#24292e",
};
const HINT: React.CSSProperties = { fontSize: 12, color: "#6a737d", marginTop: 4 };

function SettingsPage() {
  const [settings, setSettings] = useState<ExtensionSettings | null>(null);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    SDK.init().then(() => loadSettings()).then(setSettings).catch(console.error);
  }, []);

  if (!settings) {
    return <div style={{ padding: 24, color: "#6a737d" }}>Loading…</div>;
  }

  function update<K extends keyof ExtensionSettings>(key: K, value: ExtensionSettings[K]) {
    setSettings((s) => s ? { ...s, [key]: value } : s);
    setSaved(false);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    try {
      await saveSettings(settings!);
      setSaved(true);
    } catch {
      setError("Failed to save settings. Please try again.");
    }
  }

  return (
    <div style={{ padding: "24px", maxWidth: 580 }}>
      <h1 style={{ fontSize: 20, fontWeight: 700, color: "#24292e", marginBottom: 4 }}>
        AI PR Reviewer — Settings
      </h1>
      <p style={{ fontSize: 14, color: "#6a737d", marginBottom: 28 }}>
        Configure your AI review preferences for this project.
      </p>

      <form onSubmit={handleSave}>
        <div style={FIELD}>
          <label style={LABEL}>API Key</label>
          <input
            type="password"
            style={INPUT}
            value={settings.apiKey}
            onChange={(e) => update("apiKey", e.target.value)}
            placeholder="aipr_..."
            autoComplete="off"
          />
          <p style={HINT}>
            Get your API key at{" "}
            <a href="https://ai-pr-reviewer.com/dashboard" target="_blank" style={{ color: "#0366d6" }}>
              ai-pr-reviewer.com/dashboard
            </a>
          </p>
        </div>

        <div style={FIELD}>
          <label style={LABEL}>API Endpoint</label>
          <input
            type="url"
            style={INPUT}
            value={settings.apiEndpoint}
            onChange={(e) => update("apiEndpoint", e.target.value)}
          />
          <p style={HINT}>Leave as default unless you are self-hosting.</p>
        </div>

        <div style={{ ...FIELD, display: "flex", gap: 10, alignItems: "center" }}>
          <input
            id="autoReview"
            type="checkbox"
            checked={settings.autoReview}
            onChange={(e) => update("autoReview", e.target.checked)}
            style={{ width: 16, height: 16, cursor: "pointer" }}
          />
          <label htmlFor="autoReview" style={{ ...LABEL, marginBottom: 0, cursor: "pointer" }}>
            Auto-review new pull requests
          </label>
        </div>

        <div style={{ ...FIELD, display: "flex", gap: 10, alignItems: "center" }}>
          <input
            id="postComments"
            type="checkbox"
            checked={settings.postComments}
            onChange={(e) => update("postComments", e.target.checked)}
            style={{ width: 16, height: 16, cursor: "pointer" }}
          />
          <label htmlFor="postComments" style={{ ...LABEL, marginBottom: 0, cursor: "pointer" }}>
            Automatically post review comments to PR
          </label>
        </div>

        <div style={FIELD}>
          <label style={LABEL}>Minimum severity to display</label>
          <select
            style={INPUT}
            value={settings.severityThreshold}
            onChange={(e) => update("severityThreshold", e.target.value as ExtensionSettings["severityThreshold"])}
          >
            <option value="all">All (Info, Suggestion, Warning, Critical)</option>
            <option value="warning">Warning and above</option>
            <option value="critical">Critical only</option>
          </select>
        </div>

        {error && (
          <div style={{ padding: "10px 14px", background: "#ffeef0", border: "1px solid #ffc0c5", borderRadius: 4, color: "#86181d", fontSize: 13, marginBottom: 16 }}>
            {error}
          </div>
        )}

        {saved && (
          <div style={{ padding: "10px 14px", background: "#f0fff4", border: "1px solid #c3e6cb", borderRadius: 4, color: "#155724", fontSize: 13, marginBottom: 16 }}>
            Settings saved.
          </div>
        )}

        <button
          type="submit"
          style={{
            padding: "9px 22px", background: "#0366d6", color: "#fff",
            border: "none", borderRadius: 4, fontSize: 14, fontWeight: 600, cursor: "pointer",
          }}
        >
          Save Settings
        </button>
      </form>
    </div>
  );
}

SDK.init().then(() => {
  const root = ReactDOM.createRoot(document.getElementById("root")!);
  root.render(<SettingsPage />);
});
