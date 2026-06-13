import React, { useState, useMemo, useEffect } from "react";
import { X, Search, Clock } from "lucide-react";

export interface HistoryItem {
  id: number;
  text: string;
  score: number;
  verdict: "credible" | "suspicious" | "fake";
  timestamp: number;
}

interface HistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  history: HistoryItem[];
  onClearAll: () => void;
}

export function HistoryModal({
  isOpen,
  onClose,
  history,
  onClearAll,
}: HistoryModalProps) {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredHistory = useMemo(() => {
    if (!searchTerm.trim()) return history;
    const lowerSearch = searchTerm.toLowerCase();
    return history.filter(
      (item) =>
        item.text.toLowerCase().includes(lowerSearch) ||
        item.verdict.toLowerCase().includes(lowerSearch),
    );
  }, [history, searchTerm]);

  // Accessibility: Close when pressing Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isOpen, onClose]);

  // Close when clicking backdrop
  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) onClose();
  };

  // Clear with confirmation
  const handleClearAll = () => {
    if (
      window.confirm(
        "Are you sure you want to clear all history? This cannot be undone.",
      )
    ) {
      onClearAll();
      onClose();
    }
  };

  if (!isOpen) return null;

  const verdictColors: Record<string, string> = {
    credible: "bg-emerald-100 text-emerald-700",
    suspicious: "bg-amber-100 text-amber-700",
    fake: "bg-red-100 text-red-700",
  };

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="history-title"
    >
      <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-2xl w-full max-h-[80vh] flex flex-col shadow-xl m-4">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-slate-100 dark:border-slate-700">
          <div className="flex items-center gap-2">
            <Clock className="size-6 text-slate-700 dark:text-slate-300" />
            <h3
              id="history-title"
              className="text-xl font-bold text-slate-800 dark:text-slate-100"
            >
              Analysis History
            </h3>
          </div>
          <div className="flex gap-4 items-center">
            <button
              onClick={handleClearAll}
              className="text-red-500 text-sm hover:text-red-700 dark:hover:text-red-400 font-medium transition-colors disabled:opacity-50"
              disabled={history.length === 0}
              aria-label="Clear all history"
            >
              Clear All
            </button>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 text-2xl leading-none"
              aria-label="Close modal"
            >
              <X className="size-5" />
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-700">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search history..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-10 py-2.5 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition-all"
              aria-label="Search history"
            />

            {/* Clear search button */}
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                aria-label="Clear search"
              >
                <X className="size-4" />
              </button>
            )}
          </div>
        </div>

        {/* Scrollable History List */}
        <div className="flex-1 overflow-y-auto p-6">
          {filteredHistory.length === 0 ? (
            <p className="text-slate-400 dark:text-slate-500 text-center py-8">
              {history.length === 0
                ? "No analysis history yet."
                : "No matching history found."}
            </p>
          ) : (
            <div className="space-y-3">
              {filteredHistory.map((item) => (
                <div
                  key={item.id}
                  className="flex justify-between items-start gap-4 border border-slate-100 dark:border-slate-700 p-4 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <p
                      className="truncate text-slate-800 dark:text-slate-100 font-medium"
                      title={item.text}
                    >
                      {item.text}
                    </p>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                      {new Date(item.timestamp).toLocaleDateString()}{" "}
                      {new Date(item.timestamp).toLocaleTimeString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                      {item.score.toFixed(0)}/100
                    </span>
                    <span
                      className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                        verdictColors[item.verdict] ||
                        "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {item.verdict === "credible"
                        ? "Likely Real"
                        : item.verdict === "suspicious"
                          ? "Suspicious"
                          : "Likely Fake"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
