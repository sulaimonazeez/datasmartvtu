import React, { useState } from "react";
import MainGrid from "./mainGrid.jsx";
import { Database, Plus, X, CheckCircle2, Boxes } from "lucide-react";
import axiosInstance from "../api/utilities.jsx";

/* ---------------------------------------------------------------------- */
/* Deterministic accent color per collection — same 6-color family as the */
/* dashboard KPI icons, so this section reads as part of the same app.    */
/* ---------------------------------------------------------------------- */
const ACCENTS = ["#5B8DEF", "#3FBF8F", "#E8A83F", "#9B8CF2", "#E8635A", "#4FC3D9"];
const accentFor = (name = "") => {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return ACCENTS[h % ACCENTS.length];
};

const styles = `
.ma-head { display: flex; align-items: center; gap: 0.6rem; margin-bottom: 1rem; }
.ma-icon-box { width: 28px; height: 28px; border-radius: 8px; background: rgba(91,141,239,0.12); border: 1px solid rgba(91,141,239,0.25); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.ma-title { font-family: 'Space Grotesk','Inter',sans-serif; font-weight: 700; font-size: 0.92rem; color: #EDEEF2; margin: 0; }
.ma-subtitle { font-size: 0.72rem; color: #5B6272; margin: 0.1rem 0 0; }

.ma-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(270px, 1fr)); gap: 0.85rem; }

.ma-card { background: #12141B; border: 1px solid #1E212B; border-radius: 14px; overflow: hidden; transition: border-color 0.15s ease, transform 0.15s ease; }
.ma-card:hover { border-color: var(--accent-soft); transform: translateY(-2px); }
.ma-card-bar { height: 3px; background: var(--accent); }
.ma-card-body { padding: 1rem 1.1rem 1.1rem; }
.ma-card-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.7rem; }
.ma-card-icon { width: 30px; height: 30px; border-radius: 8px; background: var(--accent-wash); border: 1px solid var(--accent-soft); display: flex; align-items: center; justify-content: center; }
.ma-card-name { font-family: 'IBM Plex Mono', monospace; font-weight: 600; font-size: 0.9rem; color: #EDEEF2; margin: 0; word-break: break-word; }
.ma-card-kind { font-size: 0.68rem; color: #5B6272; text-transform: uppercase; letter-spacing: 0.06em; margin: 0.15rem 0 0.75rem; }

.ma-empty { text-align: center; padding: 3rem 1rem; background: #12141B; border: 1px dashed #1E212B; border-radius: 14px; color: #5B6272; font-size: 0.85rem; }

.ma-modal-backdrop { position: fixed; inset: 0; z-index: 300; background: rgba(4,5,8,0.75); backdrop-filter: blur(6px); display: flex; align-items: center; justify-content: center; padding: 1.5rem; }
.ma-modal { background: #12141B; border: 1px solid #1E212B; border-radius: 16px; width: 100%; max-width: 440px; box-shadow: 0 24px 64px rgba(0,0,0,0.55); overflow: hidden; }
.ma-modal-head { padding: 1.1rem 1.3rem; border-bottom: 1px solid #1E212B; display: flex; align-items: center; justify-content: space-between; }
.ma-modal-title { font-family: 'Space Grotesk','Inter',sans-serif; font-weight: 700; font-size: 0.92rem; color: #EDEEF2; margin: 0; }
.ma-modal-sub { font-size: 0.7rem; color: #5B6272; margin: 0.1rem 0 0; }
.ma-close-btn { background: #1E212B; border: 1px solid #262a36; border-radius: 50%; width: 28px; height: 28px; display: flex; align-items: center; justify-content: center; cursor: pointer; color: #8891A3; }
.ma-modal-body { padding: 1.3rem; max-height: 52vh; overflow-y: auto; display: flex; flex-direction: column; gap: 0.9rem; }
.ma-field-label { display: block; font-size: 0.68rem; font-weight: 700; color: #8891A3; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 0.35rem; }
.ma-input { width: 100%; box-sizing: border-box; background: #0B0D12; border: 1px solid #1E212B; border-radius: 9px; padding: 0.65rem 0.8rem; color: #EDEEF2; font-size: 0.84rem; outline: none; }
.ma-input:focus { border-color: #5B8DEF; }
.ma-modal-foot { padding: 1rem 1.3rem; border-top: 1px solid #1E212B; display: flex; gap: 0.6rem; justify-content: flex-end; }
.ma-btn-cancel { padding: 0.6rem 1.05rem; border-radius: 8px; background: #1E212B; border: 1px solid #262a36; color: #8891A3; font-size: 0.8rem; font-weight: 600; cursor: pointer; }
.ma-btn-save { padding: 0.6rem 1.2rem; border-radius: 8px; border: none; cursor: pointer; background: #5B8DEF; color: #0B0D12; font-size: 0.8rem; font-weight: 700; display: flex; align-items: center; gap: 0.4rem; }
.ma-btn-save[data-success="true"] { background: #3FBF8F; }
.ma-error { background: rgba(232,99,90,0.1); border: 1px solid rgba(232,99,90,0.3); border-radius: 8px; padding: 0.6rem 0.8rem; color: #E8635A; font-size: 0.8rem; }
`;

/* Generic Add Modal — discovers fields dynamically from the model name */
const GenericAddModal = ({ model, onClose }) => {
  const [fields, setFields] = useState(null); // null = loading
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  React.useEffect(() => {
    axiosInstance.get(`/model/${model}`)
      .then(res => {
        const sample = res.data?.[0];
        if (sample) {
          const exclude = ["_id", "__v", "password", "createdAt", "updatedAt", "CreatedAt", "UpdatedAt"];
          setFields(Object.keys(sample).filter(k => !exclude.includes(k)));
        } else {
          setFields(["name"]);
        }
      })
      .catch(() => setFields(["name"]));
  }, [model]);

  const handleSubmit = async () => {
    setLoading(true); setError("");
    try {
      await axiosInstance.post(`/model/${model}`, formData);
      setSuccess(true);
      setTimeout(() => { setSuccess(false); onClose(); }, 1200);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally { setLoading(false); }
  };

  const accent = accentFor(model);

  return (
    <div className="ma-modal-backdrop">
      <div className="ma-modal">
        <div className="ma-modal-head">
          <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
            <div className="ma-card-icon" style={{ "--accent-wash": `${accent}22`, "--accent-soft": `${accent}55` }}>
              <Plus size={15} color={accent} />
            </div>
            <div>
              <p className="ma-modal-title">Add {model}</p>
              <p className="ma-modal-sub">Create a new record</p>
            </div>
          </div>
          <button className="ma-close-btn" onClick={onClose}><X size={13} /></button>
        </div>

        <div className="ma-modal-body">
          {error && <div className="ma-error">{error}</div>}

          {fields === null ? (
            <p style={{ color: "#5B6272", fontSize: "0.84rem", textAlign: "center", padding: "1.4rem 0" }}>
              Detecting fields…
            </p>
          ) : (
            fields.map(field => (
              <div key={field}>
                <label className="ma-field-label">{field.replace(/_/g, " ")}</label>
                <input
                  type="text"
                  className="ma-input"
                  placeholder={`Enter ${field}`}
                  value={formData[field] || ""}
                  onChange={e => setFormData({ ...formData, [field]: e.target.value })}
                />
              </div>
            ))
          )}
        </div>

        <div className="ma-modal-foot">
          <button className="ma-btn-cancel" onClick={onClose}>Cancel</button>
          <button
            className="ma-btn-save"
            data-success={success}
            disabled={loading || success || fields === null}
            onClick={handleSubmit}
          >
            {success ? <><CheckCircle2 size={14} /> Saved</> : loading ? "Saving…" : "Save record"}
          </button>
        </div>
      </div>
    </div>
  );
};

const ModelApp = ({ data }) => {
  const [addModel, setAddModel] = useState(null);
  const filteredData = Array.isArray(data) ? data.filter(d => d !== "User") : [];

  return (
    <>
      <style>{styles}</style>
      <section style={{ marginBottom: "2rem" }}>
        <div className="ma-head">
          <div className="ma-icon-box"><Boxes size={14} color="#5B8DEF" /></div>
          <div>
            <p className="ma-title">Application models</p>
            <p className="ma-subtitle">{filteredData.length} registered collection{filteredData.length === 1 ? "" : "s"}</p>
          </div>
        </div>

        {filteredData.length === 0 ? (
          <div className="ma-empty">No application models found</div>
        ) : (
          <div className="ma-grid">
            {filteredData.map((name, idx) => {
              const accent = accentFor(name);
              return (
                <div
                  key={idx}
                  className="ma-card"
                  style={{ "--accent": accent, "--accent-soft": `${accent}55` }}
                >
                  <div className="ma-card-bar" />
                  <div className="ma-card-body">
                    <div className="ma-card-top">
                      <div className="ma-card-icon" style={{ "--accent-wash": `${accent}1f`, "--accent-soft": `${accent}55` }}>
                        <Database size={14} color={accent} />
                      </div>
                    </div>
                    <p className="ma-card-name">{name}</p>
                    <p className="ma-card-kind">collection</p>
                    <MainGrid databaseName={name} onAdd={setAddModel} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {addModel && <GenericAddModal model={addModel} onClose={() => setAddModel(null)} />}
    </>
  );
};

export default ModelApp;
