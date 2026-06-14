import { useState, useEffect, useRef, useCallback } from "react";
import { Mail, Sparkles, ArrowUp, Loader2 } from "lucide-react";
import ResultsView from "./components/ResultsView";
import EmailForm from "./components/EmailForm";
import Sidebar from "./components/Sidebar";
import { queryAgent } from "./api";
import type { ChatMessage, ChatSession } from "./types";

const PROGRESS_STEPS = [
  { message: "Analyzing your travel request…", duration: 3000 },
  { message: "Searching flights & hotels…", duration: 8000 },
  { message: "Comparing prices across airlines…", duration: 10000 },
  { message: "Processing search results…", duration: 12000 },
  { message: "Composing your travel report…", duration: 15000 },
  { message: "Almost there — finalizing details…", duration: 60000 },
];


const STORAGE_KEY = "travelsensei_sessions";

function loadSessions(): ChatSession[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveSessions(sessions: ChatSession[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
}

function generateTitle(query: string): string {
  return query.length > 50 ? query.slice(0, 50) + "…" : query;
}

export default function App() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [query, setQuery] = useState("");
  const [showEmail, setShowEmail] = useState(false);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [progressIndex, setProgressIndex] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sessions, setSessions] = useState<ChatSession[]>(loadSessions);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Progress animation
  useEffect(() => {
    if (!loading) {
      setProgressIndex(0);
      if (timerRef.current) clearTimeout(timerRef.current);
      return;
    }
    if (progressIndex < PROGRESS_STEPS.length - 1) {
      timerRef.current = setTimeout(() => {
        setProgressIndex((i) => i + 1);
      }, PROGRESS_STEPS[progressIndex].duration);
    }
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [loading, progressIndex]);

  // Auto-scroll
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Save session when messages change
  const saveCurrentSession = useCallback((msgs: ChatMessage[]) => {
    if (msgs.length === 0) return;
    const firstUserMsg = msgs.find((m) => m.role === "user");
    if (!firstUserMsg) return;

    setSessions((prev) => {
      let id = activeSessionId;
      let updated: ChatSession[];

      if (id) {
        updated = prev.map((s) =>
          s.id === id ? { ...s, messages: msgs, timestamp: Date.now() } : s
        );
      } else {
        id = crypto.randomUUID();
        const newSession: ChatSession = {
          id,
          title: generateTitle(firstUserMsg.content),
          timestamp: Date.now(),
          messages: msgs,
        };
        updated = [newSession, ...prev];
        setActiveSessionId(id);
      }

      saveSessions(updated);
      return updated;
    });
  }, [activeSessionId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!q || loading) return;

    setQuery("");
    setError(null);
    setShowEmail(false);
    setProgressIndex(0);

    const newMessages: ChatMessage[] = [...messages, { role: "user", content: q }];
    setMessages(newMessages);
    setLoading(true);

    try {
      const res = await queryAgent(q);
      const withResponse: ChatMessage[] = [
        ...newMessages,
        { role: "assistant", content: res.content, threadId: res.thread_id },
      ];
      setMessages(withResponse);
      setActiveThreadId(res.thread_id);
      saveCurrentSession(withResponse);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      saveCurrentSession(newMessages);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e as unknown as React.FormEvent);
    }
  };

  const handleNewChat = () => {
    setMessages([]);
    setActiveSessionId(null);
    setActiveThreadId(null);
    setError(null);
    setShowEmail(false);
    setSidebarOpen(false);
  };

  const handleSelectSession = (id: string) => {
    const session = sessions.find((s) => s.id === id);
    if (session) {
      setMessages(session.messages);
      setActiveSessionId(id);
      setError(null);
      setShowEmail(false);
      setSidebarOpen(false);
    }
  };

  const handleDeleteSession = (id: string) => {
    setSessions((prev) => {
      const updated = prev.filter((s) => s.id !== id);
      saveSessions(updated);
      return updated;
    });
    if (activeSessionId === id) {
      setMessages([]);
      setActiveSessionId(null);
      setActiveThreadId(null);
    }
  };

  const hasMessages = messages.length > 0;

  return (
    <div style={{ minHeight: "100dvh", display: "flex", flexDirection: "column", background: "#0d0d0d" }}>

      {/* Sidebar */}
      <Sidebar
        sessions={sessions}
        activeId={activeSessionId}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
        onSelect={handleSelectSession}
        onNew={handleNewChat}
        onDelete={handleDeleteSession}
      />

      {/* ── Hero (empty state) ─────────────────────────────────────── */}
      {!hasMessages && !loading && (
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "24px", paddingBottom: "120px" }}>
          <div className="animate-float" style={{ marginBottom: "20px" }}>
            <div className="gradient-bg" style={{ width: "48px", height: "48px", borderRadius: "16px", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 8px 24px rgba(99,102,241,0.25)" }}>
              <Sparkles size={22} color="#fff" />
            </div>
          </div>
          <h1 style={{ fontSize: "clamp(28px, 4vw, 40px)", fontWeight: 600, color: "#fff", marginBottom: "12px", textAlign: "center", letterSpacing: "-0.02em" }}>
            What trip are you planning?
          </h1>
          <p style={{ color: "#8e8ea0", fontSize: "16px", maxWidth: "420px", textAlign: "center", lineHeight: 1.6 }}>
            Find flights, hotels, and curated travel recommendations powered by AI.
          </p>
        </div>
      )}

      {/* ── Chat thread ────────────────────────────────────────────── */}
      {(hasMessages || loading) && (
        <div style={{ flex: 1, overflowY: "auto" }}>
          <div style={{ maxWidth: "768px", margin: "0 auto", padding: "32px 24px 24px" }}>

            {messages.map((msg, i) => (
              <div key={i} className="animate-fade-in-up">
                {msg.role === "user" ? (
                  /* ── User bubble ── */
                  <div style={{ padding: "12px 0 20px" }}>
                    <div style={{ display: "flex", justifyContent: "flex-end" }}>
                      <div style={{
                        maxWidth: "80%",
                        borderRadius: "24px",
                        padding: "14px 20px",
                        background: "#2b2b2b",
                        fontSize: "15px",
                        color: "#fff",
                        lineHeight: 1.6,
                      }}>
                        {msg.content}
                      </div>
                    </div>
                  </div>
                ) : (
                  /* ── Assistant response ── */
                  <div style={{ padding: "12px 0 28px" }}>
                    <div style={{ display: "flex", alignItems: "flex-start", gap: "14px" }}>
                      <div className="gradient-bg" style={{
                        width: "28px", height: "28px", borderRadius: "50%",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        flexShrink: 0, marginTop: "2px",
                        boxShadow: "0 4px 12px rgba(99,102,241,0.2)",
                      }}>
                        <Sparkles size={13} color="#fff" />
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <ResultsView content={msg.content} />

                        {/* Email button */}
                        {i === messages.length - 1 && msg.threadId && !showEmail && (
                          <div style={{ marginTop: "20px" }}>
                            <button
                              id="show-email-btn"
                              onClick={() => { setActiveThreadId(msg.threadId!); setShowEmail(true); }}
                              style={{
                                display: "flex", alignItems: "center", gap: "8px",
                                padding: "8px 16px", borderRadius: "8px",
                                border: "1px solid #393939", background: "transparent",
                                fontSize: "12px", fontWeight: 500, color: "#8e8ea0",
                                cursor: "pointer", transition: "all 0.15s",
                              }}
                              onMouseEnter={(e) => { e.currentTarget.style.background = "#1a1a1a"; e.currentTarget.style.color = "#fff"; }}
                              onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#8e8ea0"; }}
                            >
                              <Mail size={13} />
                              Forward Itinerary via Email
                            </button>
                          </div>
                        )}

                        {i === messages.length - 1 && showEmail && activeThreadId && (
                          <div style={{ marginTop: "20px" }}>
                            <EmailForm threadId={activeThreadId} onClose={() => setShowEmail(false)} />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}

            {/* ── Loading state ── */}
            {loading && (
              <div style={{ padding: "12px 0 28px" }} className="animate-fade-in-up">
                <div style={{ display: "flex", alignItems: "flex-start", gap: "14px" }}>
                  <div className="gradient-bg" style={{
                    width: "28px", height: "28px", borderRadius: "50%",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    flexShrink: 0, marginTop: "2px",
                    boxShadow: "0 4px 12px rgba(99,102,241,0.2)",
                  }}>
                    <Sparkles size={13} color="#fff" />
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px", padding: "8px 0" }}>
                    <div style={{ display: "flex", gap: "4px" }}>
                      <span className="animate-bounce" style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#8e8ea0", display: "inline-block", animationDelay: "0ms" }}></span>
                      <span className="animate-bounce" style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#8e8ea0", display: "inline-block", animationDelay: "150ms" }}></span>
                      <span className="animate-bounce" style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#8e8ea0", display: "inline-block", animationDelay: "300ms" }}></span>
                    </div>
                    <span style={{ fontSize: "14px", color: "#8e8ea0" }}>
                      {PROGRESS_STEPS[progressIndex].message}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* ── Error ── */}
            {error && (
              <div style={{ padding: "12px 0 28px" }} className="animate-fade-in-up">
                <div style={{ display: "flex", alignItems: "flex-start", gap: "14px" }}>
                  <div style={{
                    width: "28px", height: "28px", borderRadius: "50%",
                    background: "rgba(239,68,68,0.15)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    flexShrink: 0, marginTop: "2px",
                  }}>
                    <Sparkles size={13} color="#ef4444" />
                  </div>
                  <p style={{ fontSize: "14px", color: "#ef4444", padding: "6px 0" }}>{error}</p>
                </div>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>
        </div>
      )}

      {/* ── Input bar ──────────────────────────────────────────────── */}
      <div style={{ width: "100%", paddingTop: "12px", paddingBottom: "20px", flexShrink: 0 }}>
        <div style={{ maxWidth: "768px", margin: "0 auto", paddingLeft: "24px", paddingRight: "24px" }}>
          <form onSubmit={handleSubmit}>
            <div style={{
              position: "relative",
              borderRadius: "16px",
              border: "1px solid #393939",
              backgroundColor: "#2f2f2f",
              boxShadow: "0 4px 24px rgba(0,0,0,0.4)",
              transition: "border-color 0.2s",
            }}>
              <textarea
                id="travel-query-input"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about flights, hotels, or travel plans…"
                rows={2}
                disabled={loading}
                style={{
                  width: "100%",
                  resize: "none",
                  background: "transparent",
                  padding: "16px 56px 16px 20px",
                  fontSize: "15px",
                  lineHeight: "1.6",
                  color: "#fff",
                  outline: "none",
                  border: "none",
                  opacity: loading ? 0.5 : 1,
                  fontFamily: "inherit",
                }}
              />
              <button
                type="submit"
                disabled={loading || !query.trim()}
                aria-label="Send"
                style={{
                  position: "absolute",
                  right: "10px",
                  bottom: "10px",
                  width: "36px",
                  height: "36px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: "12px",
                  background: loading || !query.trim() ? "rgba(255,255,255,0.15)" : "#fff",
                  color: loading || !query.trim() ? "rgba(255,255,255,0.3)" : "#000",
                  border: "none",
                  cursor: loading || !query.trim() ? "not-allowed" : "pointer",
                  transition: "all 0.15s",
                }}
              >
                {loading ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <ArrowUp size={16} strokeWidth={2.5} />
                )}
              </button>
            </div>
          </form>
          <p style={{ textAlign: "center", marginTop: "8px", fontSize: "11px", color: "#6b6b80" }}>
            TravelSensei may produce inaccurate info. Verify details before booking.
          </p>
        </div>
      </div>
    </div>
  );
}
