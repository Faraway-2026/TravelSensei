import { Plus, MessageSquare, Trash2, PanelLeftClose, PanelLeft } from "lucide-react";
import type { ChatSession } from "../types";

interface Props {
  sessions: ChatSession[];
  activeId: string | null;
  isOpen: boolean;
  onToggle: () => void;
  onSelect: (id: string) => void;
  onNew: () => void;
  onDelete: (id: string) => void;
}

export default function Sidebar({ sessions, activeId, isOpen, onToggle, onSelect, onNew, onDelete }: Props) {
  return (
    <>
      {/* Toggle button when sidebar is closed */}
      {!isOpen && (
        <button
          onClick={onToggle}
          style={{
            position: "fixed",
            top: "16px",
            left: "16px",
            zIndex: 50,
            width: "36px",
            height: "36px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "8px",
            background: "transparent",
            color: "#8e8ea0",
            border: "none",
            cursor: "pointer",
            transition: "color 0.15s",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = "#fff")}
          onMouseLeave={(e) => (e.currentTarget.style.color = "#8e8ea0")}
          aria-label="Open sidebar"
        >
          <PanelLeft size={20} />
        </button>
      )}

      {/* Sidebar panel */}
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          bottom: 0,
          width: "260px",
          backgroundColor: "#171717",
          borderRight: "1px solid #2a2a2a",
          transform: isOpen ? "translateX(0)" : "translateX(-100%)",
          transition: "transform 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
          zIndex: 40,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        {/* Header */}
        <div style={{ padding: "12px", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid #2a2a2a" }}>
          <button
            onClick={onNew}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "8px 12px",
              borderRadius: "8px",
              background: "transparent",
              color: "#ececec",
              border: "1px solid #393939",
              cursor: "pointer",
              fontSize: "13px",
              fontWeight: 500,
              transition: "background 0.15s",
              flex: 1,
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "#2a2a2a")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
          >
            <Plus size={15} />
            New Chat
          </button>
          <button
            onClick={onToggle}
            style={{
              width: "36px",
              height: "36px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: "8px",
              background: "transparent",
              color: "#8e8ea0",
              border: "none",
              cursor: "pointer",
              marginLeft: "8px",
              transition: "color 0.15s",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = "#fff")}
            onMouseLeave={(e) => (e.currentTarget.style.color = "#8e8ea0")}
            aria-label="Close sidebar"
          >
            <PanelLeftClose size={18} />
          </button>
        </div>

        {/* Session list */}
        <div style={{ flex: 1, overflowY: "auto", padding: "8px" }}>
          {sessions.length === 0 && (
            <p style={{ fontSize: "13px", color: "#6b6b80", textAlign: "center", padding: "24px 12px" }}>
              No conversations yet
            </p>
          )}
          {sessions.map((s) => (
            <div
              key={s.id}
              onClick={() => onSelect(s.id)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: "10px 12px",
                borderRadius: "8px",
                cursor: "pointer",
                background: s.id === activeId ? "#2a2a2a" : "transparent",
                transition: "background 0.15s",
                marginBottom: "2px",
              }}
              onMouseEnter={(e) => { if (s.id !== activeId) e.currentTarget.style.background = "#222"; }}
              onMouseLeave={(e) => { if (s.id !== activeId) e.currentTarget.style.background = "transparent"; }}
            >
              <MessageSquare size={14} style={{ color: "#8e8ea0", flexShrink: 0 }} />
              <span style={{
                flex: 1,
                fontSize: "13px",
                color: s.id === activeId ? "#fff" : "#c5c5d2",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}>
                {s.title}
              </span>
              <button
                onClick={(e) => { e.stopPropagation(); onDelete(s.id); }}
                style={{
                  width: "24px",
                  height: "24px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: "4px",
                  background: "transparent",
                  color: "#6b6b80",
                  border: "none",
                  cursor: "pointer",
                  opacity: 0.5,
                  transition: "opacity 0.15s, color 0.15s",
                  flexShrink: 0,
                }}
                onMouseEnter={(e) => { e.currentTarget.style.opacity = "1"; e.currentTarget.style.color = "#ef4444"; }}
                onMouseLeave={(e) => { e.currentTarget.style.opacity = "0.5"; e.currentTarget.style.color = "#6b6b80"; }}
                aria-label="Delete chat"
              >
                <Trash2 size={13} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Overlay when sidebar open on mobile */}
      {isOpen && (
        <div
          onClick={onToggle}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.5)",
            zIndex: 35,
          }}
          className="lg:hidden"
        />
      )}
    </>
  );
}
