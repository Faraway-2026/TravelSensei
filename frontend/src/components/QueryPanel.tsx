import { useState } from "react";
import { Search, Loader2 } from "lucide-react";

interface Props {
  onSubmit: (query: string) => void;
  loading: boolean;
}

export default function QueryPanel({ onSubmit, loading }: Props) {
  const [query, setQuery] = useState("");
  const [isFocused, setIsFocused] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim() && !loading) onSubmit(query.trim());
  };

  return (
    <section
      id="query-panel"
      className="w-full max-w-2xl mx-auto animate-fade-in-up relative z-10"
    >
      <div className={`absolute -inset-0.5 rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-500 opacity-20 blur transition-opacity duration-500 ${isFocused ? 'opacity-60' : 'opacity-20'}`}></div>
      <form 
        onSubmit={handleSubmit} 
        className={`relative glass-panel rounded-2xl transition-all duration-300 ${isFocused ? 'animate-glow-pulse border-[var(--color-accent-primary)]' : ''}`}
      >
        <textarea
          id="travel-query-input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder="Where do you want to go? Try: flights from Delhi to Tokyo, 4-star hotels in Kyoto…"
          rows={3}
          disabled={loading}
          className="w-full resize-none rounded-2xl bg-transparent px-6 py-5 pr-16 text-[16px] leading-relaxed text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] outline-none disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={loading || !query.trim()}
          aria-label="Search travel options"
          className="absolute right-4 bottom-4 flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 backdrop-blur-md text-white transition-all duration-300 hover:bg-white/20 hover:scale-105 active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed border border-white/10 hover:border-white/20 hover:shadow-[0_0_15px_rgba(255,255,255,0.2)]"
        >
          {loading ? (
            <Loader2 size={20} className="animate-spin text-[var(--color-accent-primary)]" />
          ) : (
            <Search size={20} className={query.trim() ? "text-[var(--color-accent-primary)]" : "text-white/70"} />
          )}
        </button>
      </form>
    </section>
  );
}
