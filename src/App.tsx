
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Search, Zap, Info, MessageSquare, AlertCircle, History, Trash2 } from "lucide-react";
import { getDebateEvidence } from "./services/gemini";
import { DebateResponse } from "./types";
import EvidenceCard from "./components/EvidenceCard";
import LoadingState from "./components/LoadingState";

export default function App() {
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<DebateResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<{query: string, timestamp: number}[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const savedHistory = localStorage.getItem("debate_history");
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
  }, []);

  const handleSearch = async (e?: React.FormEvent, customQuery?: string) => {
    if (e) e.preventDefault();
    const searchQuery = customQuery || query;
    if (!searchQuery.trim()) return;

    setIsLoading(true);
    setError(null);
    try {
      const data = await getDebateEvidence(searchQuery);
      setResult(data);
      
      const newHistory = [
        { query: searchQuery, timestamp: Date.now() },
        ...history.filter(h => h.query !== searchQuery).slice(0, 4)
      ];
      setHistory(newHistory);
      localStorage.setItem("debate_history", JSON.stringify(newHistory));
    } catch (err) {
      setError("Failed to find evidence. Please try a different query.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem("debate_history");
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-1.5 rounded-lg shadow-lg shadow-blue-200">
              <Zap className="text-white" size={20} />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-800">
              Debate<span className="text-blue-600">Evidence</span>
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => window.open('https://ai.google.dev/gemini-api/docs/grounding', '_blank')}
              className="text-slate-400 hover:text-slate-600 transition-colors p-2 rounded-full hover:bg-slate-100"
              title="About Grounding"
            >
              <Info size={20} />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        {/* Search Section */}
        <section className="mb-12">
          <div className="text-center mb-8">
            <motion.h2 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-3 tracking-tight"
            >
              Find Verified Evidence Instantly
            </motion.h2>
            <motion.p 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-slate-500 max-w-2xl mx-auto text-lg"
            >
              Enter a debate topic or claim. We'll scan global sources, verify statistics, 
              and provide structured evidence for your arguments.
            </motion.p>
          </div>

          <form onSubmit={handleSearch} className="relative max-w-3xl mx-auto">
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search className="text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20} />
              </div>
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g., 'Impact of carbon tax on GDP' or 'Universal Basic Income pilot results'"
                className="block w-full pl-12 pr-32 py-4 bg-white border border-slate-200 rounded-2xl shadow-sm focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all text-lg outline-none"
                disabled={isLoading}
              />
              <div className="absolute inset-y-0 right-2 flex items-center">
                <button
                  type="submit"
                  disabled={isLoading || !query.trim()}
                  className="bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white px-6 py-2 rounded-xl font-semibold transition-all flex items-center gap-2 shadow-md shadow-blue-100 active:scale-95"
                >
                  {isLoading ? "Searching..." : "Find Evidence"}
                </button>
              </div>
            </div>

            {/* History Tags */}
            {history.length > 0 && !isLoading && (
              <div className="mt-4 flex flex-wrap items-center gap-2 justify-center">
                <div className="flex items-center gap-1 text-xs font-bold text-slate-400 uppercase tracking-widest mr-2">
                  <History size={12} /> Recent:
                </div>
                {history.map((h, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      setQuery(h.query);
                      handleSearch(undefined, h.query);
                    }}
                    className="text-sm bg-slate-200 hover:bg-slate-300 text-slate-600 px-3 py-1 rounded-full transition-colors"
                  >
                    {h.query}
                  </button>
                ))}
                <button 
                  type="button"
                  onClick={clearHistory}
                  className="text-slate-400 hover:text-red-500 transition-colors p-1"
                  title="Clear History"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            )}
          </form>
        </section>

        {/* Results Section */}
        <AnimatePresence mode="wait">
          {isLoading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <LoadingState />
            </motion.div>
          ) : error ? (
            <motion.div
              key="error"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-red-50 border border-red-100 text-red-600 p-6 rounded-2xl flex items-center gap-4 max-w-2xl mx-auto shadow-sm"
            >
              <AlertCircle size={32} />
              <div>
                <h4 className="font-bold">Search Error</h4>
                <p>{error}</p>
              </div>
            </motion.div>
          ) : result ? (
            <motion.div
              key="results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-8"
            >
              {/* Summary Card */}
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-blue-600 rounded-3xl p-8 text-white shadow-xl shadow-blue-200 relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 p-8 opacity-10">
                  <Zap size={120} />
                </div>
                <div className="relative z-10">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="bg-white/20 p-1 rounded-md">
                      <MessageSquare size={16} />
                    </div>
                    <span className="text-sm font-bold uppercase tracking-widest opacity-80">Evidence Synthesis</span>
                  </div>
                  <h3 className="text-2xl font-bold leading-tight">
                    {result.summary}
                  </h3>
                </div>
              </motion.div>

              {/* Evidence Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {result.evidence.map((ev, idx) => (
                  <EvidenceCard key={ev.id} evidence={ev} index={idx} />
                ))}
              </div>

              {/* Rebuttals Section */}
              {result.suggestedRebuttals && result.suggestedRebuttals.length > 0 && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-slate-800 rounded-3xl p-8 text-white shadow-xl"
                >
                  <h4 className="text-lg font-bold mb-6 flex items-center gap-2">
                    <AlertCircle className="text-amber-400" size={20} />
                    Strategic Rebuttals & Counter-points
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {result.suggestedRebuttals.map((rebuttal, idx) => (
                      <div key={idx} className="bg-white/5 border border-white/10 p-4 rounded-xl hover:bg-white/10 transition-colors">
                        <p className="text-slate-300 text-sm leading-relaxed">
                          {rebuttal}
                        </p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-20"
            >
              <div className="bg-slate-100 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-300 shadow-inner">
                <Search size={48} />
              </div>
              <h3 className="text-xl font-semibold text-slate-400">
                Ready for your first query
              </h3>
              <p className="text-slate-400 text-sm mt-2">
                Try searching for a controversial topic or a specific claim.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="max-w-5xl mx-auto px-4 py-12 border-t border-slate-200 mt-20 text-center">
        <p className="text-slate-400 text-sm">
          AI Debate Evidence Finder • Powered by Google Gemini & Real-time Grounding
        </p>
      </footer>
    </div>
  );
}
