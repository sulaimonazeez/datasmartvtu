// src/admin/notifications/RichTextEditor.jsx
//
// A small contentEditable-based rich text editor. Deliberately has NO
// new npm dependency (no react-quill/tiptap) — this project's
// package.json wasn't touched, so there's nothing new to install.
// Swap this out for a fuller editor later if you want one; it outputs
// plain HTML either way, so nothing downstream needs to change.

import React, { useRef, useEffect, useCallback } from "react";
import { Bold, Italic, Underline, List, ListOrdered, Link2, Heading2 } from "lucide-react";

const BTN_STYLE = {
  display: "flex", alignItems: "center", justifyContent: "center",
  width: 30, height: 28, borderRadius: 6, cursor: "pointer",
  background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
  color: "#cbd5e1",
};

const RichTextEditor = ({ value, onChange, placeholder = "Write your campaign content…" }) => {
  const ref = useRef(null);
  const lastValue = useRef(value);

  // Only push external value changes into the DOM when they didn't
  // originate from this editor (e.g. switching to edit an existing
  // campaign) — avoids clobbering the cursor position while typing.
  useEffect(() => {
    if (ref.current && value !== lastValue.current) {
      ref.current.innerHTML = value || "";
      lastValue.current = value;
    }
  }, [value]);

  const emit = useCallback(() => {
    const html = ref.current?.innerHTML || "";
    lastValue.current = html;
    onChange(html);
  }, [onChange]);

  const exec = (command, arg = null) => {
    ref.current?.focus();
    document.execCommand(command, false, arg);
    emit();
  };

  const insertLink = () => {
    const url = window.prompt("Link URL:");
    if (url) exec("createLink", url);
  };

  return (
    <div style={{ border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, overflow: "hidden" }}>
      <div style={{ display: "flex", gap: "0.3rem", padding: "0.5rem", background: "rgba(255,255,255,0.03)", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
        <button type="button" style={BTN_STYLE} onMouseDown={(e) => e.preventDefault()} onClick={() => exec("bold")} title="Bold"><Bold size={14} /></button>
        <button type="button" style={BTN_STYLE} onMouseDown={(e) => e.preventDefault()} onClick={() => exec("italic")} title="Italic"><Italic size={14} /></button>
        <button type="button" style={BTN_STYLE} onMouseDown={(e) => e.preventDefault()} onClick={() => exec("underline")} title="Underline"><Underline size={14} /></button>
        <button type="button" style={BTN_STYLE} onMouseDown={(e) => e.preventDefault()} onClick={() => exec("formatBlock", "<h2>")} title="Heading"><Heading2 size={14} /></button>
        <button type="button" style={BTN_STYLE} onMouseDown={(e) => e.preventDefault()} onClick={() => exec("insertUnorderedList")} title="Bullet list"><List size={14} /></button>
        <button type="button" style={BTN_STYLE} onMouseDown={(e) => e.preventDefault()} onClick={() => exec("insertOrderedList")} title="Numbered list"><ListOrdered size={14} /></button>
        <button type="button" style={BTN_STYLE} onMouseDown={(e) => e.preventDefault()} onClick={insertLink} title="Insert link"><Link2 size={14} /></button>
      </div>
      <div
        ref={ref}
        contentEditable
        suppressContentEditableWarning
        onInput={emit}
        onBlur={emit}
        data-placeholder={placeholder}
        style={{
          minHeight: 220, padding: "0.9rem 1rem", color: "#e2e8f0", fontSize: "0.88rem",
          lineHeight: 1.6, outline: "none", background: "#0c0c14",
        }}
        className="rte-editable"
      />
      <style>{`
        .rte-editable:empty:before { content: attr(data-placeholder); color: rgba(148,163,184,0.4); }
        .rte-editable a { color: #a5b4fc; }
        .rte-editable h2 { font-size: 1.1rem; font-weight: 700; margin: 0.4em 0; }
        .rte-editable ul, .rte-editable ol { padding-left: 1.4em; }
      `}</style>
    </div>
  );
};

export default RichTextEditor;
