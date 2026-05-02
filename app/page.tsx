"use client";

import { useState, useEffect, useMemo } from "react";

interface Note {
  id: string;
  title: string;
  content: string;
  color: string;
  pinned: boolean;
  createdAt: string;
  updatedAt: string;
}

const COLORS = [
  "#1e293b", "#1e3a5f", "#14532d", "#4a1942", "#431407", "#1c1917",
];

const COLOR_LABELS: Record<string, string> = {
  "#1e293b": "Default",
  "#1e3a5f": "Blue",
  "#14532d": "Green",
  "#4a1942": "Purple",
  "#431407": "Red",
  "#1c1917": "Dark",
};

function generateId() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
}

const STORAGE_KEY = "notes_app_data";

export default function NotesApp() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editNote, setEditNote] = useState<Note | null>(null);
  const [form, setForm] = useState({ title: "", content: "", color: COLORS[0] });
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [view, setView] = useState<"grid" | "list">("grid");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setNotes(JSON.parse(saved));
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    } catch {}
  }, [notes]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    const result = notes.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q)
    );
    return [
      ...result.filter((n) => n.pinned),
      ...result.filter((n) => !n.pinned),
    ];
  }, [notes, search]);

  function openNew() {
    setForm({ title: "", content: "", color: COLORS[0] });
    setEditNote(null);
    setShowForm(true);
  }

  function openEdit(note: Note) {
    setForm({ title: note.title, content: note.content, color: note.color });
    setEditNote(note);
    setShowForm(true);
  }

  function handleSave() {
    if (!form.title.trim() && !form.content.trim()) return;
    const now = new Date().toISOString();
    if (editNote) {
      setNotes((prev) =>
        prev.map((n) =>
          n.id === editNote.id
            ? { ...n, title: form.title, content: form.content, color: form.color, updatedAt: now }
            : n
        )
      );
    } else {
      setNotes((prev) => [
        {
          id: generateId(),
          title: form.title || "Untitled",
          content: form.content,
          color: form.color,
          pinned: false,
          createdAt: now,
          updatedAt: now,
        },
        ...prev,
      ]);
    }
    setShowForm(false);
    setEditNote(null);
  }

  function togglePin(id: string) {
    setNotes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, pinned: !n.pinned } : n))
    );
  }

  function handleDelete(id: string) {
    setNotes((prev) => prev.filter((n) => n.id !== id));
    setDeleteId(null);
  }

  const pinnedCount = notes.filter((n) => n.pinned).length;

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0f172a",
      fontFamily: "'Segoe UI', system-ui, sans-serif",
      maxWidth: "100vw",
      overflowX: "hidden",
    }}>

      {/* Header */}
      <div style={{
        background: "#1e293b",
        borderBottom: "1px solid #334155",
        padding: "0 1rem",
        position: "sticky",
        top: 0,
        zIndex: 40,
      }}>
        <div style={{
          maxWidth: "700px",
          margin: "0 auto",
          padding: "0.9rem 0",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "0.75rem",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span style={{ fontSize: "1.4rem" }}>📒</span>
            <span style={{ fontSize: "1.1rem", fontWeight: 800, color: "#f1f5f9" }}>Notes</span>
            <span style={{
              fontSize: "11px", fontWeight: 700,
              background: "#334155", color: "#94a3b8",
              padding: "2px 8px", borderRadius: "20px",
            }}>{notes.length}</span>
          </div>
          <div style={{ display: "flex", gap: "8px" }}>
            {/* View toggle */}
            <button
              onClick={() => setView(view === "grid" ? "list" : "grid")}
              style={{
                background: "#334155", border: "none", borderRadius: "8px",
                padding: "7px 10px", color: "#94a3b8", fontSize: "14px",
                cursor: "pointer",
              }}
            >
              {view === "grid" ? "☰" : "⊞"}
            </button>
            {/* New note */}
            <button
              onClick={openNew}
              style={{
                background: "linear-gradient(135deg, #3b82f6, #8b5cf6)",
                border: "none", borderRadius: "8px",
                padding: "7px 14px", color: "#fff",
                fontSize: "13px", fontWeight: 700,
                cursor: "pointer", fontFamily: "inherit",
              }}
            >
              + New
            </button>
          </div>
        </div>

        {/* Search */}
        <div style={{ maxWidth: "700px", margin: "0 auto", paddingBottom: "0.9rem" }}>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="🔍  Search notes..."
            style={{
              width: "100%",
              padding: "0.65rem 1rem",
              background: "#0f172a",
              border: "1.5px solid #334155",
              borderRadius: "10px",
              color: "#f1f5f9",
              fontSize: "14px",
              fontFamily: "inherit",
              outline: "none",
              boxSizing: "border-box",
            }}
          />
        </div>
      </div>

      {/* Content */}
      <div style={{ maxWidth: "700px", margin: "0 auto", padding: "1rem" }}>

        {/* Stats row */}
        {notes.length > 0 && (
          <div style={{ display: "flex", gap: "8px", marginBottom: "1rem", flexWrap: "wrap" }}>
            {[
              { label: "Total", value: notes.length, color: "#60a5fa" },
              { label: "Pinned", value: pinnedCount, color: "#f59e0b" },
              { label: "Results", value: filtered.length, color: "#a78bfa" },
            ].map((s) => (
              <div key={s.label} style={{
                background: "#1e293b", borderRadius: "10px",
                padding: "6px 14px", border: "1px solid #334155",
                display: "flex", gap: "6px", alignItems: "center",
              }}>
                <span style={{ fontSize: "13px", fontWeight: 800, color: s.color }}>{s.value}</span>
                <span style={{ fontSize: "12px", color: "#64748b" }}>{s.label}</span>
              </div>
            ))}
          </div>
        )}

        {/* Pinned section label */}
        {filtered.some((n) => n.pinned) && (
          <p style={{ margin: "0 0 0.5rem", fontSize: "11px", fontWeight: 700, color: "#f59e0b", textTransform: "uppercase", letterSpacing: "0.08em" }}>
            📌 Pinned
          </p>
        )}

        {/* Notes Grid / List */}
        {filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "4rem 1rem", color: "#475569" }}>
            <div style={{ fontSize: "3rem", marginBottom: "0.75rem" }}>📭</div>
            <p style={{ margin: 0, fontSize: "15px", fontWeight: 600, color: "#64748b" }}>
              {search ? "No notes match your search" : "No notes yet"}
            </p>
            {!search && (
              <button
                onClick={openNew}
                style={{
                  marginTop: "1rem",
                  background: "linear-gradient(135deg, #3b82f6, #8b5cf6)",
                  border: "none", borderRadius: "10px",
                  padding: "0.65rem 1.5rem", color: "#fff",
                  fontSize: "14px", fontWeight: 700,
                  cursor: "pointer", fontFamily: "inherit",
                }}
              >
                Create your first note
              </button>
            )}
          </div>
        ) : (
          <div style={{
            display: view === "grid" ? "grid" : "flex",
            gridTemplateColumns: view === "grid" ? "repeat(auto-fill, minmax(155px, 1fr))" : undefined,
            flexDirection: view === "list" ? "column" : undefined,
            gap: "10px",
          }}>
            {filtered.map((note) => (
              <div
                key={note.id}
                onClick={() => openEdit(note)}
                style={{
                  background: note.color,
                  borderRadius: "14px",
                  padding: "1rem",
                  border: "1px solid rgba(255,255,255,0.06)",
                  cursor: "pointer",
                  position: "relative",
                  transition: "transform 0.15s, box-shadow 0.15s",
                  minHeight: view === "grid" ? "130px" : undefined,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLDivElement).style.transform = "translateY(-2px)";
                  (e.currentTarget as HTMLDivElement).style.boxShadow = "0 8px 20px rgba(0,0,0,0.3)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLDivElement).style.transform = "translateY(0)";
                  (e.currentTarget as HTMLDivElement).style.boxShadow = "none";
                }}
              >
                {/* Pin badge */}
                {note.pinned && (
                  <span style={{
                    position: "absolute", top: "8px", right: "8px",
                    fontSize: "12px",
                  }}>📌</span>
                )}

                <div>
                  {note.title && (
                    <p style={{
                      margin: "0 0 6px",
                      fontSize: "14px", fontWeight: 700,
                      color: "#f1f5f9",
                      paddingRight: note.pinned ? "20px" : "0",
                      overflow: "hidden",
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical",
                    }}>
                      {note.title}
                    </p>
                  )}
                  {note.content && (
                    <p style={{
                      margin: 0,
                      fontSize: "13px",
                      color: "#94a3b8",
                      lineHeight: 1.5,
                      overflow: "hidden",
                      display: "-webkit-box",
                      WebkitLineClamp: view === "grid" ? 3 : 2,
                      WebkitBoxOrient: "vertical",
                    }}>
                      {note.content}
                    </p>
                  )}
                </div>

                {/* Bottom row */}
                <div style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginTop: "0.75rem",
                }}>
                  <span style={{ fontSize: "11px", color: "#475569" }}>
                    {timeAgo(note.updatedAt)}
                  </span>
                  <div style={{ display: "flex", gap: "6px" }} onClick={(e) => e.stopPropagation()}>
                    {/* Pin */}
                    <button
                      onClick={() => togglePin(note.id)}
                      title={note.pinned ? "Unpin" : "Pin"}
                      style={{
                        background: "rgba(255,255,255,0.07)",
                        border: "none", borderRadius: "6px",
                        width: "26px", height: "26px",
                        cursor: "pointer", fontSize: "12px",
                        display: "flex", alignItems: "center", justifyContent: "center",
                      }}
                    >
                      {note.pinned ? "🔕" : "📌"}
                    </button>
                    {/* Delete */}
                    <button
                      onClick={() => setDeleteId(note.id)}
                      title="Delete"
                      style={{
                        background: "rgba(239,68,68,0.15)",
                        border: "none", borderRadius: "6px",
                        width: "26px", height: "26px",
                        cursor: "pointer", fontSize: "12px",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        color: "#ef4444",
                      }}
                    >
                      🗑
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showForm && (
        <div style={{
          position: "fixed", inset: 0,
          background: "rgba(0,0,0,0.7)",
          zIndex: 100,
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
        }}>
          <div style={{
            background: form.color,
            borderRadius: "20px 20px 0 0",
            padding: "1.5rem 1.25rem",
            width: "100%",
            maxWidth: "700px",
            border: "1px solid rgba(255,255,255,0.08)",
            maxHeight: "90vh",
            overflowY: "auto",
          }}>
            {/* Modal header */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
              <h2 style={{ margin: 0, fontSize: "1rem", fontWeight: 800, color: "#f1f5f9" }}>
                {editNote ? "Edit Note" : "New Note"}
              </h2>
              <button
                onClick={() => setShowForm(false)}
                style={{
                  background: "rgba(255,255,255,0.1)", border: "none",
                  borderRadius: "8px", padding: "5px 10px",
                  color: "#94a3b8", cursor: "pointer", fontSize: "16px",
                }}
              >
                ✕
              </button>
            </div>

            {/* Title */}
            <input
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="Title"
              style={{
                width: "100%",
                background: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "10px",
                padding: "0.75rem 1rem",
                color: "#f1f5f9",
                fontSize: "16px",
                fontWeight: 700,
                fontFamily: "inherit",
                outline: "none",
                boxSizing: "border-box",
                marginBottom: "10px",
              }}
            />

            {/* Content */}
            <textarea
              value={form.content}
              onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
              placeholder="Write your note here..."
              rows={6}
              style={{
                width: "100%",
                background: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "10px",
                padding: "0.75rem 1rem",
                color: "#f1f5f9",
                fontSize: "14px",
                fontFamily: "inherit",
                outline: "none",
                resize: "vertical",
                boxSizing: "border-box",
                lineHeight: 1.6,
              }}
            />

            {/* Color picker */}
            <div style={{ marginTop: "0.9rem" }}>
              <p style={{ margin: "0 0 8px", fontSize: "12px", color: "#64748b", fontWeight: 600 }}>Note Color</p>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                {COLORS.map((color) => (
                  <button
                    key={color}
                    onClick={() => setForm((f) => ({ ...f, color }))}
                    title={COLOR_LABELS[color]}
                    style={{
                      width: "32px", height: "32px",
                      borderRadius: "50%",
                      background: color,
                      border: form.color === color ? "3px solid #60a5fa" : "2px solid rgba(255,255,255,0.15)",
                      cursor: "pointer",
                      transition: "transform 0.15s",
                      transform: form.color === color ? "scale(1.2)" : "scale(1)",
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Save button */}
            <button
              onClick={handleSave}
              disabled={!form.title.trim() && !form.content.trim()}
              style={{
                width: "100%",
                marginTop: "1.25rem",
                padding: "0.85rem",
                background: (!form.title.trim() && !form.content.trim())
                  ? "#334155"
                  : "linear-gradient(135deg, #3b82f6, #8b5cf6)",
                border: "none", borderRadius: "12px",
                color: "#fff", fontSize: "15px", fontWeight: 700,
                cursor: (!form.title.trim() && !form.content.trim()) ? "not-allowed" : "pointer",
                fontFamily: "inherit",
              }}
            >
              {editNote ? "Save Changes" : "Add Note"}
            </button>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteId && (
        <div style={{
          position: "fixed", inset: 0,
          background: "rgba(0,0,0,0.7)",
          zIndex: 100,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "1rem",
        }}>
          <div style={{
            background: "#1e293b",
            borderRadius: "16px",
            padding: "1.5rem",
            width: "100%",
            maxWidth: "320px",
            border: "1px solid #334155",
            textAlign: "center",
          }}>
            <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>🗑️</div>
            <p style={{ margin: "0 0 6px", fontSize: "15px", fontWeight: 700, color: "#f1f5f9" }}>Delete Note?</p>
            <p style={{ margin: "0 0 1.25rem", fontSize: "13px", color: "#64748b" }}>This cannot be undone.</p>
            <div style={{ display: "flex", gap: "8px" }}>
              <button
                onClick={() => setDeleteId(null)}
                style={{
                  flex: 1, padding: "0.65rem",
                  background: "transparent",
                  border: "1px solid #334155",
                  borderRadius: "10px", color: "#94a3b8",
                  fontSize: "14px", cursor: "pointer", fontFamily: "inherit",
                }}
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteId)}
                style={{
                  flex: 1, padding: "0.65rem",
                  background: "#ef4444",
                  border: "none", borderRadius: "10px",
                  color: "#fff", fontSize: "14px", fontWeight: 700,
                  cursor: "pointer", fontFamily: "inherit",
                }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile FAB */}
      <button
        onClick={openNew}
        style={{
          position: "fixed",
          bottom: "1.5rem",
          right: "1.5rem",
          width: "56px",
          height: "56px",
          borderRadius: "50%",
          background: "linear-gradient(135deg, #3b82f6, #8b5cf6)",
          border: "none",
          color: "#fff",
          fontSize: "1.6rem",
          cursor: "pointer",
          boxShadow: "0 4px 20px rgba(59,130,246,0.5)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 50,
        }}
      >
        +
      </button>
    </div>
  );
}




