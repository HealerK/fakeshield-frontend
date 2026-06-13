import { motion } from "motion/react";
import { FileText, Link, Globe, Search } from "lucide-react";

interface AnalyzerProps {
  inputText: string;
  setInputText: (value: string) => void;
  inputUrl: string;
  setInputUrl: (value: string) => void;
  activeTab: "text" | "url";
  setActiveTab: (value: "text" | "url") => void;
  isAnalyzing: boolean;
  handleAnalyze: () => void;
  handleReset: () => void;
  hasResult: boolean;
}

const SAMPLES = [
  {
    label: "Miracle cure",
    text: "Scientists discover miracle cure that eliminates all diseases in 24 hours using household items.",
  },
  {
    label: "Tech earnings",
    text: "Apple reports Q2 2026 earnings of $94.8 billion, beating analyst expectations by 3%.",
  },
  {
    label: "Election claim",
    text: "Unverified sources claim millions of fraudulent ballots were found in a warehouse overnight.",
  },
  {
    label: "Science study",
    text: "New peer-reviewed study links regular exercise to a 35% reduction in cardiovascular disease risk.",
  },
];

export function Analyzer({
  inputText,
  setInputText,
  inputUrl,
  setInputUrl,
  activeTab,
  setActiveTab,
  isAnalyzing,
  handleAnalyze,
  handleReset,
  hasResult,
}: AnalyzerProps) {
  const currentVal = activeTab === "text" ? inputText : inputUrl;

  return (
    <section id="analyze" className="py-20 bg-slate-50 dark:bg-slate-950">
      <div className="max-w-3xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-10"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-slate-100 mb-3">
            Analyze Any Content
          </h2>
          <p className="text-slate-500 dark:text-slate-400">
            Paste text, a headline, or a URL — our AI does the rest.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="bg-white rounded-2xl shadow-xl shadow-slate-200/70 border border-slate-100 overflow-hidden dark:bg-slate-900 dark:shadow-black/20 dark:border-slate-800"
        >
          {/* Live indicator */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
            <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              FakeShield Analyzer
            </span>
            <span className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Live
            </span>
          </div>

          <div className="p-6">
            {/* Tab switcher */}
            <div className="flex gap-2 mb-5">
              <button
                onClick={() => setActiveTab("text")}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  activeTab === "text"
                    ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                    : "bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600"
                }`}
              >
                <FileText className="size-3.5" />
                Text
              </button>
              <button
                onClick={() => setActiveTab("url")}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  activeTab === "url"
                    ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                    : "bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600"
                }`}
              >
                <Link className="size-3.5" />
                URL
              </button>
            </div>

            {/* Sample prompts */}
            {activeTab === "text" && (
              <div className="mb-4">
                <p className="text-xs text-slate-400 dark:text-slate-500 mb-2">
                  Try a sample headline or type your own — press Ctrl+Enter to analyze
                </p>
                <div className="flex flex-wrap gap-2">
                  {SAMPLES.map((s) => (
                    <button
                      key={s.label}
                      onClick={() => setInputText(s.text)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                        inputText === s.text
                          ? "bg-blue-600 text-white border-blue-600"
                          : "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-600 hover:text-blue-600 dark:hover:text-blue-400"
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Input area */}
            {activeTab === "text" ? (
              <textarea
                className="w-full min-h-[140px] p-4 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition-all"
                placeholder="Paste article text or a headline here…"
                aria-label="Article text to analyze"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.ctrlKey || e.metaKey) && e.key === "Enter" && !isAnalyzing) {
                    handleAnalyze();
                  }
                }}
              />
            ) : (
              <div className="relative">
                <Globe className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-slate-400 dark:text-slate-500" />
                <input
                  type="url"
                  className="w-full pl-10 pr-4 py-3.5 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition-all"
                  placeholder="https://example.com/news-article"
                  aria-label="Article URL to analyze"
                  value={inputUrl}
                  onChange={(e) => setInputUrl(e.target.value)}
                />
              </div>
            )}

            {/* Buttons */}
            <div className="flex gap-3 mt-4">
              <button
                onClick={handleAnalyze}
                disabled={isAnalyzing || !currentVal.trim()}
                className="flex-1 flex items-center justify-center gap-2 py-3.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all shadow-md shadow-blue-600/25"
              >
                {isAnalyzing ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Analyzing…
                  </>
                ) : (
                  <>
                    <Search className="size-4" />
                    Analyse Credibility
                  </>
                )}
              </button>
              {hasResult && (
                <button
                  onClick={handleReset}
                  className="px-5 py-3.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 font-medium rounded-xl transition-all text-sm"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
