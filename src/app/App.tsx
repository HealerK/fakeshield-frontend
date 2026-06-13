import { useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import { predictNews } from "../services/api";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { FavoritesModal, type Favorite } from "./components/FavoritesModal";
import { HistoryModal, type HistoryItem } from "./components/HistoryModal";

// Modular UI components
import { Navbar } from "./components/Navbar";
import { Hero } from "./components/Hero";
import { Analyzer } from "./components/Analyzer";
import { Results, type AnalysisResult } from "./components/Results";
import { StatsSection } from "./components/StatsSection";
import { HowItWorks } from "./components/HowItWorks";
import { CtaBanner } from "./components/CtaBanner";
import { Footer } from "./components/Footer";

export default function App() {
  const [inputText, setInputText] = useState("");
  const [inputUrl, setInputUrl] = useState("");
  const [activeTab, setActiveTab] = useState<"text" | "url">("text");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [responseTime, setResponseTime] = useState<number | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  // Persist recent analyses history in local storage
  const [recentAnalyses, setRecentAnalyses] = useLocalStorage<HistoryItem[]>(
    "analysis_history",
    []
  );

  const [favorites, setFavorites] = useLocalStorage<Favorite[]>(
    "favorites",
    []
  );
  
  const [showFavModal, setShowFavModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);

  const handleAnalyze = async () => {
    const content = activeTab === "text" ? inputText : inputUrl;
    if (!content.trim()) return;

    setIsAnalyzing(true);
    setResult(null);
    setResponseTime(null);

    try {
      const startTime = performance.now();
      const apiResult = await predictNews(content);
      const endTime = performance.now();
      setResponseTime(endTime - startTime);

      const verdict =
        apiResult.label === "REAL"
          ? "credible"
          : apiResult.label === "FAKE"
            ? "fake"
            : "suspicious";

      // Credibility is the inverse of the model's fake-probability,
      // so the gauge always reflects the actual model output.
      const credibilityScore = Math.round(100 - apiResult.probability_fake);

      const probFake = apiResult.probability_fake / 100;
      const mlBreakdown = {
        real: Math.round((1 - probFake) * 100),
        uncertain: 0,
        fake: Math.round(probFake * 100),
      };

      // Derive bias from how strongly the model leans fake, and emotion
      // load from the measured stylistic features — not from the verdict.
      const biasLevel =
        apiResult.probability_fake >= 75
          ? "High"
          : apiResult.probability_fake >= 40
            ? "Medium"
            : "Low";

      const styling = apiResult.styling;
      const emotionLoad =
        styling && (styling.exclamations >= 3 || styling.uppercase_ratio > 15)
          ? "High"
          : styling &&
              (styling.exclamations >= 1 ||
                styling.questions >= 2 ||
                styling.uppercase_ratio > 8)
            ? "Medium"
            : "Low";

      const analysisResult: AnalysisResult = {
        verdict,
        credibilityScore,
        confidence: apiResult.confidence,
        biasLevel,
        emotionLoad,
        keySignals: apiResult.key_signals ?? [],
        mlBreakdown,
        limeExplanation: apiResult.lime_explanation ?? [],
        originalText: apiResult.original_text ?? content,
        metadata: apiResult.metadata,
        styling: apiResult.styling,
        // ★ NEW
        translatedText: apiResult.translated_text,
        detectedLanguage: apiResult.detected_language,
        wasTranslated: apiResult.was_translated,
      };

      setResult(analysisResult);
      toast.success("Analysis complete!");

      // Bring the result card into view — on smaller screens it renders
      // below the fold and users otherwise don't realize it appeared.
      requestAnimationFrame(() => {
        document
          .getElementById("results")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      });

      const titleOrContent = apiResult.metadata?.title || content;
      const shortText = titleOrContent.slice(0, 50) + (titleOrContent.length > 50 ? "…" : "");
      
      const newId = Date.now();
      setRecentAnalyses((prev: HistoryItem[]) => [
        {
          id: newId,
          text: shortText,
          score: credibilityScore,
          verdict,
          timestamp: Date.now(),
        },
        ...prev.slice(0, 19), // Limit to 20 history items
      ]);
    } catch (error) {
      console.error("API error:", error);
      toast.error(
        error instanceof Error ? error.message : "Analysis failed. Please check backend."
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setInputText("");
    setInputUrl("");
  };

  const addToFavorites = () => {
    if (!result) return;
    const titleOrContent = result.metadata?.title || result.originalText;
    const newFavorite: Favorite = {
      id: Date.now(),
      text:
        titleOrContent.slice(0, 50) +
        (titleOrContent.length > 50 ? "…" : ""),
      score: result.credibilityScore,
      verdict: result.verdict,
    };
    setFavorites((prev) => {
      if (prev.some((fav) => fav.text === newFavorite.text)) return prev;
      return [newFavorite, ...prev];
    });
    toast.success("Added to favorites! ⭐");
  };

  const removeFromFavorites = (id: number) => {
    setFavorites((prev) => prev.filter((item) => item.id !== id));
    toast.success("Removed from favorites");
  };

  const clearHistory = () => {
    setRecentAnalyses([]);
    toast.success("History cleared");
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 font-sans">
      <Navbar
        favorites={favorites}
        setShowFavModal={setShowFavModal}
        recentAnalyses={recentAnalyses}
        setShowHistoryModal={setShowHistoryModal}
      />
      <Toaster position="top-right" />

      {/* Hero Banner */}
      <Hero />

      {/* Main Analyzer Inputs card */}
      <Analyzer
        inputText={inputText}
        setInputText={setInputText}
        inputUrl={inputUrl}
        setInputUrl={setInputUrl}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isAnalyzing={isAnalyzing}
        handleAnalyze={handleAnalyze}
        handleReset={handleReset}
        hasResult={!!result}
      />

      {/* Analyzing placeholder — LIME explanations take several seconds,
          so set expectations instead of leaving a blank page */}
      {isAnalyzing && (
        <div className="max-w-3xl mx-auto px-6 mt-6" role="status" aria-live="polite">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl shadow-slate-200/70 dark:shadow-black/20 border border-slate-100 dark:border-slate-800 p-8 text-center">
            <span className="inline-block w-8 h-8 border-[3px] border-blue-200 dark:border-blue-900 border-t-blue-600 rounded-full animate-spin mb-4" />
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              Analyzing content…
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
              The model also computes a word-level explanation, which can take
              5–30 seconds.
            </p>
          </div>
        </div>
      )}

      {/* Result Cards & Explanations */}
      {result && (
        <Results
          result={result}
          responseTime={responseTime}
          recentAnalyses={recentAnalyses}
          addToFavorites={addToFavorites}
          handleReset={handleReset}
        />
      )}

      {/* Statistics Counter section */}
      <StatsSection />

      {/* How It Works Grid */}
      <HowItWorks />

      {/* Bottom CTA Conversion Banner */}
      <CtaBanner />

      {/* Footer */}
      <Footer />

      {/* Render Favorites Modal */}
      {showFavModal && (
        <FavoritesModal
          favorites={favorites}
          onClose={() => setShowFavModal(false)}
          onRemove={removeFromFavorites}
        />
      )}

      {/* Render History Modal */}
      <HistoryModal
        isOpen={showHistoryModal}
        onClose={() => setShowHistoryModal(false)}
        history={recentAnalyses}
        onClearAll={clearHistory}
      />
    </div>
  );
}
