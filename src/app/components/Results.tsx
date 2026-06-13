import { useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  CheckCircle,
  AlertTriangle,
  XCircle,
  Tag,
  Clock,
  Heart,
  BarChart3,
} from "lucide-react";
import { Separator } from "./ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "./ui/tooltip";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { ArticleMetadata, StylingFeatures } from "../../services/api";

export type Verdict = "credible" | "suspicious" | "fake";

export interface AnalysisResult {
  verdict: Verdict;
  credibilityScore: number;
  confidence: number;
  biasLevel: "Low" | "Medium" | "High";
  emotionLoad: "Low" | "Medium" | "High";
  keySignals: string[];
  mlBreakdown: { real: number; uncertain: number; fake: number };
  limeExplanation: { word: string; score: number }[];
  originalText: string;
  metadata?: ArticleMetadata;
  styling?: StylingFeatures;
  // ★ NEW
  translatedText?: string;
  // ★ NEW
  detectedLanguage?: string;
  // ★ NEW
  wasTranslated?: boolean;
}

interface ResultsProps {
  result: AnalysisResult;
  responseTime: number | null;
  recentAnalyses: { id: number; text: string; score: number; verdict: Verdict; timestamp: number }[];
  addToFavorites: () => void;
  handleReset: () => void;
}

// ── Verdict badge helper ────────────────────────────────────────────────────
function VerdictChip({ verdict }: { verdict: Verdict }) {
  const map = {
    credible: {
      label: "Likely Real",
      bg: "bg-emerald-50 dark:bg-emerald-900/30 border-emerald-200 dark:border-emerald-700 text-emerald-700 dark:text-emerald-400",
      dot: "bg-emerald-500",
    },
    suspicious: {
      label: "Suspicious",
      bg: "bg-amber-50 dark:bg-amber-900/30 border-amber-200 dark:border-amber-700 text-amber-700 dark:text-amber-400",
      dot: "bg-amber-500",
    },
    fake: {
      label: "Likely Fake",
      bg: "bg-red-50 dark:bg-red-900/30 border-red-200 dark:border-red-700 text-red-700 dark:text-red-400",
      dot: "bg-red-500",
    },
  };
  const v = map[verdict];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium border ${v.bg}`}
    >
      <span className={`w-2 h-2 rounded-full ${v.dot}`} />
      {v.label}
    </span>
  );
}

function MetricBadge({ label, value }: { label: string; value: string }) {
  const colorMap: Record<string, string> = {
    Low: "text-emerald-600 dark:text-emerald-400",
    Medium: "text-amber-600 dark:text-amber-400",
    High: "text-red-600 dark:text-red-400",
  };
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
      <span
        className={`text-xl font-semibold ${colorMap[value] ?? "text-slate-800 dark:text-slate-200"}`}
      >
        {value}
      </span>
      <span className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
        {label}
      </span>
    </div>
  );
}

// ── Recharts Credibility Gauge ───────────────────────────────────────────────
function CredibilityGauge({ score, verdict }: { score: number; verdict: Verdict }) {
  // Keep a sliver of colored arc even at 0 so the gauge never looks broken
  const shown = Math.min(Math.max(score, 2), 98);
  const data = [{ value: shown }, { value: 100 - shown }];

  let color = "#10b981"; // emerald-500
  if (verdict === "suspicious") color = "#f59e0b"; // amber-500
  if (verdict === "fake") color = "#ef4444"; // red-500

  const numberColor: Record<Verdict, string> = {
    credible: "text-emerald-600 dark:text-emerald-400",
    suspicious: "text-amber-600 dark:text-amber-400",
    fake: "text-red-600 dark:text-red-400",
  };

  return (
    <div className="relative w-full h-24 flex items-center justify-center">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="95%"
            startAngle={180}
            endAngle={0}
            innerRadius={50}
            outerRadius={65}
            dataKey="value"
            stroke="none"
          >
            <Cell fill={color} cornerRadius={10} />
            {/* Semi-transparent slate works on both light and dark cards */}
            <Cell fill="rgba(148, 163, 184, 0.25)" />
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <div className="absolute bottom-1 left-0 right-0 text-center">
        <span className={`text-3xl font-extrabold ${numberColor[verdict]}`}>
          {score.toFixed(0)}
        </span>
        <span className="text-xs text-slate-500 dark:text-slate-400">/100</span>
      </div>
    </div>
  );
}

// ── Stacked probability bar ─────────────────────────────────────────────────
// A two-value split reads faster as a single bar than as a donut — and a
// donut with one ~100% slice looks broken.
function BreakdownChart({ real, fake }: { real: number; fake: number }) {
  const segments = [
    { name: "Real", value: real, color: "#10b981" },
    { name: "Fake", value: fake, color: "#ef4444" },
  ];

  return (
    <div className="bg-slate-50 dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-700 space-y-4">
      <div
        className="flex w-full h-4 rounded-full overflow-hidden"
        role="img"
        aria-label={`Model probability: ${real}% real, ${fake}% fake`}
      >
        {segments.map(
          (seg) =>
            seg.value > 0 && (
              <motion.div
                key={seg.name}
                initial={{ flexGrow: 0 }}
                animate={{ flexGrow: seg.value }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                style={{ backgroundColor: seg.color, flexBasis: 0 }}
              />
            )
        )}
      </div>
      <div className="flex items-center justify-between">
        {segments.map((seg) => (
          <div key={seg.name} className="flex items-center gap-2 text-sm">
            <span
              className="w-3 h-3 rounded-full flex-shrink-0"
              style={{ backgroundColor: seg.color }}
            />
            <span className="font-medium text-slate-600 dark:text-slate-300">
              {seg.name}
            </span>
            <span className="font-bold text-slate-900 dark:text-white">
              {seg.value}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── LIME Highlighting ────────────────────────────────────────────────────────
function LimeHighlight({
  text,
  limeWords,
}: {
  text: string;
  limeWords: { word: string; score: number }[];
}) {
  // LIME weights are tiny in absolute terms (often 0.01–0.15), so normalize
  // against the strongest word in this result — otherwise highlights are
  // nearly invisible, especially in dark mode.
  const maxAbsScore = Math.max(
    ...limeWords.map((item) => Math.abs(item.score)),
    1e-6
  );

  const highlightedText = text.split(/(\s+)/).map((chunk, index) => {
    const cleanChunk = chunk.toLowerCase().replace(/[^a-zA-Z]/g, "");
    if (!cleanChunk) {
      return <span key={index}>{chunk}</span>;
    }

    const match = limeWords.find(
      (item) => item.word.toLowerCase() === cleanChunk
    );

    if (!match) {
      return <span key={index}>{chunk}</span>;
    }

    // Scale opacity by relative importance: strongest word ≈ 0.55, weakest ≈ 0.15
    const opacity = 0.15 + (Math.abs(match.score) / maxAbsScore) * 0.4;
    const isFake = match.score > 0;
    const style = {
      backgroundColor: isFake
        ? `rgba(239, 68, 68, ${opacity})`
        : `rgba(16, 185, 129, ${opacity})`,
      borderBottom: isFake
        ? `2px solid rgba(239, 68, 68, ${opacity + 0.2})`
        : `2px solid rgba(16, 185, 129, ${opacity + 0.2})`,
    };

    return (
      <Tooltip key={index}>
        <TooltipTrigger asChild>
          <span
            className="rounded px-1 py-0.5 font-medium transition-colors hover:ring-1 hover:ring-slate-400/30 cursor-help"
            style={style}
          >
            {chunk}
          </span>
        </TooltipTrigger>
        <TooltipContent sideOffset={4} className="bg-slate-900 text-white dark:bg-white dark:text-slate-900 text-xs font-semibold p-2 rounded shadow">
          {isFake
            ? `Pushes toward FAKE (LIME weight ${match.score.toFixed(3)})`
            : `Pushes toward REAL (LIME weight ${match.score.toFixed(3)})`}
        </TooltipContent>
      </Tooltip>
    );
  });

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 mb-3">
        <Tag className="size-4 text-slate-400 dark:text-slate-500" />
        <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
          Explanation highlights
        </span>
      </div>
      <div className="rounded-2xl bg-slate-50 dark:bg-slate-800 p-5 text-sm leading-8 text-slate-700 dark:text-slate-300 border border-slate-100 dark:border-slate-700">
        {highlightedText}
      </div>
    </div>
  );
}

export function Results({
  result,
  responseTime,
  recentAnalyses,
  addToFavorites,
  handleReset,
}: ResultsProps) {
  const resultRef = useRef<HTMLDivElement>(null);
  
  const verdictColors: Record<Verdict, string> = {
    credible: "text-emerald-600 dark:text-emerald-400",
    suspicious: "text-amber-600 dark:text-amber-400",
    fake: "text-red-600 dark:text-red-400",
  };

  return (
    <div id="results" className="max-w-3xl mx-auto px-6 mt-6 scroll-mt-24">
      <motion.div
        ref={resultRef}
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.5 }}
        className="bg-white rounded-2xl shadow-xl shadow-slate-200/70 border border-slate-100 overflow-hidden dark:bg-slate-900 dark:shadow-black/20 dark:border-slate-800"
      >
        {/* Verdict header */}
        <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div
                className={`p-2 rounded-xl ${
                  result.verdict === "credible"
                    ? "bg-emerald-100 dark:bg-emerald-900/40"
                    : result.verdict === "suspicious"
                      ? "bg-amber-100 dark:bg-amber-900/40"
                      : "bg-red-100 dark:bg-red-900/40"
                }`}
              >
                {result.verdict === "credible" ? (
                  <CheckCircle className="size-5 text-emerald-600 dark:text-emerald-400" />
                ) : result.verdict === "suspicious" ? (
                  <AlertTriangle className="size-5 text-amber-600 dark:text-amber-400" />
                ) : (
                  <XCircle className="size-5 text-red-600 dark:text-red-400" />
                )}
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-0.5">
                  Verdict
                </p>
                <VerdictChip verdict={result.verdict} />
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-0.5">
                Model confidence
              </p>
              <p className={`text-3xl font-extrabold ${verdictColors[result.verdict]}`}>
                {result.confidence}%
              </p>
              {responseTime !== null && (
                <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">
                  Analyzed in {(responseTime / 1000).toFixed(1)} s
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Gauge + Metrics block */}
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="w-full md:w-1/3 flex flex-col items-center justify-center p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
              <CredibilityGauge score={result.credibilityScore} verdict={result.verdict} />
              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">Credibility score</span>
            </div>
            <div className="w-full md:w-2/3 flex gap-3 h-full">
              <MetricBadge label="Bias level" value={result.biasLevel} />
              <MetricBadge label="Emotion load" value={result.emotionLoad} />
            </div>
          </div>

          {/* Styling analysis details (uppercase, punctuation clickbait checks) */}
          {result.styling && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <BarChart3 className="size-4 text-slate-400 dark:text-slate-500" />
                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Stylistic NLP Indicators
                </span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="p-3.5 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 text-center">
                  <span className="text-base font-bold text-slate-800 dark:text-white">
                    {result.styling.uppercase_ratio}%
                  </span>
                  <span className="block text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">Uppercase Characters</span>
                </div>
                <div className="p-3.5 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 text-center">
                  <span className="text-base font-bold text-slate-800 dark:text-white">
                    {result.styling.exclamations}
                  </span>
                  <span className="block text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">Exclamations (!)</span>
                </div>
                <div className="p-3.5 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 text-center">
                  <span className="text-base font-bold text-slate-800 dark:text-white">
                    {result.styling.questions}
                  </span>
                  <span className="block text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">Questions (?)</span>
                </div>
                <div className={`p-3.5 rounded-xl border text-center font-medium ${
                  result.styling.is_clickbait 
                    ? "bg-red-50/40 dark:bg-red-950/20 border-red-100 dark:border-red-900 text-red-600 dark:text-red-400" 
                    : "bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-100 dark:border-emerald-900 text-emerald-600 dark:text-emerald-400"
                }`}>
                  <span className="text-base font-bold">
                    {result.styling.is_clickbait ? "Yes" : "No"}
                  </span>
                  <span className="block text-[10px] opacity-80 mt-0.5">Clickbait Style</span>
                </div>
              </div>
            </div>
          )}

          {/* URL Preview Card */}
          {result.metadata && result.metadata.title && (
            <div className="rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 p-5 flex flex-col md:flex-row gap-5">
              {result.metadata.top_image && (
                <div className="w-full md:w-1/3 h-32 rounded-xl overflow-hidden flex-shrink-0 border border-slate-200/50 dark:border-slate-800">
                  <img
                    src={result.metadata.top_image}
                    alt={result.metadata.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = "none";
                    }}
                  />
                </div>
              )}
              <div className="flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-[9px] font-extrabold uppercase tracking-wider text-blue-600 bg-blue-50 dark:bg-blue-950/40 dark:text-blue-400 px-2 py-0.5 rounded">
                      Scraped Article
                    </span>
                    {result.metadata.domain && (
                      <span className="text-xs text-slate-400 dark:text-slate-500 font-medium">
                        {result.metadata.domain}
                      </span>
                    )}
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white line-clamp-2 leading-snug">
                    {result.metadata.title}
                  </h4>
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-2 flex flex-wrap gap-x-4 gap-y-1">
                  {result.metadata.authors && result.metadata.authors.length > 0 && (
                    <span>By {result.metadata.authors.join(", ")}</span>
                  )}
                  {result.metadata.publish_date && (
                    <span>Published: {result.metadata.publish_date.split(" ")[0]}</span>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Key signals */}
          {result.keySignals.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Tag className="size-4 text-slate-400 dark:text-slate-500" />
                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Key signals detected
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {result.keySignals.map((sig: string) => (
                  <span
                    key={sig}
                    className="px-3 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 text-xs font-medium rounded-full border border-blue-100 dark:border-blue-700"
                  >
                    {sig}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Save to Favorites button */}
          <div className="flex gap-2">
            <button
              onClick={addToFavorites}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/30 text-red-700 dark:text-red-400 text-sm font-medium rounded-lg transition-colors border border-red-200 dark:border-red-800"
            >
              <Heart className="size-4 fill-current text-red-500" />
              Save to Favorites
            </button>
          </div>

          <Separator className="dark:bg-slate-700" />
          
          {/* ★ NEW: Original text display if translation took place */}
          {result.wasTranslated && (
            <div className="mb-4">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-1.5">
                Original input text ({result.detectedLanguage?.toUpperCase()})
              </span>
              <div className="p-4 bg-slate-50/50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 rounded-xl text-xs text-slate-600 dark:text-slate-400 font-sans leading-relaxed">
                {result.originalText}
              </div>
            </div>
          )}

          {/* LIME highlights (processed on translated text if translation was performed) */}
          {result.wasTranslated && (
            <div className="flex items-center gap-1.5 px-3 py-2 bg-blue-50/50 dark:bg-blue-950/20 text-blue-700 dark:text-blue-400 text-xs rounded-lg border border-blue-100/50 dark:border-blue-900/50 mb-3 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
              Auto-translated to English for model compatibility. Highlighted explanation is rendered on the translation.
            </div>
          )}
          <LimeHighlight
            text={result.wasTranslated && result.translatedText ? result.translatedText : result.originalText}
            limeWords={result.limeExplanation}
          />

          {/* Recharts ML breakdown donut */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <BarChart3 className="size-4 text-slate-400 dark:text-slate-500" />
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Machine Learning Probability Breakdown
              </span>
            </div>
            <BreakdownChart
              real={result.mlBreakdown.real}
              fake={result.mlBreakdown.fake}
            />
          </div>

          <Separator className="dark:bg-slate-700" />

          {/* Recent analyses list snippet */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Clock className="size-4 text-slate-400 dark:text-slate-500" />
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Recent analyses
              </span>
            </div>
            <div className="space-y-2">
              {recentAnalyses
                .slice(0, 3)
                .map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-2 h-2 rounded-full flex-shrink-0 ${
                          item.verdict === "credible"
                            ? "bg-emerald-500"
                            : item.verdict === "suspicious"
                              ? "bg-amber-400"
                              : "bg-red-500"
                        }`}
                      />
                      <span className="text-sm text-slate-700 dark:text-slate-300 truncate max-w-[200px]">
                        {item.text}
                      </span>
                    </div>
                    <span
                      className={`text-sm font-semibold ${
                        item.verdict === "credible"
                          ? "text-emerald-600 dark:text-emerald-400"
                          : item.verdict === "suspicious"
                            ? "text-amber-600 dark:text-amber-400"
                            : "text-red-600 dark:text-red-400"
                      }`}
                    >
                      {item.score.toFixed(0)}/100
                    </span>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
