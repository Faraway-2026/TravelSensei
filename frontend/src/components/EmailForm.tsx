import { useState } from "react";
import { Send, Loader2, X } from "lucide-react";
import { sendEmail } from "../api";

interface Props {
  threadId: string;
  onClose: () => void;
}

export default function EmailForm({ threadId, onClose }: Props) {
  const [sender, setSender] = useState("");
  const [receiver, setReceiver] = useState("");
  const [subject, setSubject] = useState("Travel Information");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    ok: boolean;
    msg: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sender || !receiver) return;

    setLoading(true);
    setResult(null);

    try {
      const res = await sendEmail({
        thread_id: threadId,
        sender_email: sender,
        receiver_email: receiver,
        subject,
      });
      setResult({ ok: res.success, msg: res.message });
    } catch (err: unknown) {
      setResult({
        ok: false,
        msg: err instanceof Error ? err.message : "Failed to send",
      });
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-[var(--color-glass-border)] bg-black/20 px-4 py-3 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] outline-none transition-all focus:border-[var(--color-accent-primary)] focus:bg-black/40 focus:ring-1 focus:ring-[var(--color-accent-primary)]/30";

  return (
    <div
      id="email-form"
      className="w-full max-w-2xl mx-auto mt-6 animate-fade-in-up glass-panel rounded-2xl p-8 relative z-10"
    >
      <div className="flex items-center justify-between mb-6 border-b border-[var(--color-glass-border)] pb-4">
        <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--color-text-muted)]">
          Forward Itinerary
        </h2>
        <button
          onClick={onClose}
          aria-label="Close email form"
          className="text-[var(--color-text-muted)] hover:text-white transition-colors p-1 hover:bg-white/10 rounded-full"
        >
          <X size={18} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            id="sender-email-input"
            type="email"
            placeholder="Your email"
            value={sender}
            onChange={(e) => setSender(e.target.value)}
            required
            className={inputClass}
          />
          <input
            id="receiver-email-input"
            type="email"
            placeholder="Recipient email"
            value={receiver}
            onChange={(e) => setReceiver(e.target.value)}
            required
            className={inputClass}
          />
        </div>
        <input
          id="email-subject-input"
          type="text"
          placeholder="Subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className={inputClass}
        />
        <div className="pt-2">
          <button
            type="submit"
            disabled={loading || !sender || !receiver}
            className="w-full flex items-center justify-center gap-2 rounded-xl gradient-bg px-6 py-3.5 text-sm font-semibold text-white transition-all duration-300 hover:shadow-[0_0_20px_rgba(129,140,248,0.4)] hover:brightness-110 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:shadow-none"
          >
            {loading ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <Send size={18} />
            )}
            {loading ? "Transmitting…" : "Send Itinerary"}
          </button>
        </div>
      </form>

      {result && (
        <div className={`mt-5 p-3 rounded-xl border text-sm text-center font-medium animate-fade-in-up ${
            result.ok 
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400" 
              : "border-red-500/30 bg-red-500/10 text-red-400"
          }`}
        >
          {result.msg}
        </div>
      )}
    </div>
  );
}
