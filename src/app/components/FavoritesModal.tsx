import React from "react";
import { X, Heart } from "lucide-react";

export interface Favorite {
  id: number;
  text: string;
  score: number;
  verdict: "credible" | "suspicious" | "fake";
}

interface FavoritesModalProps {
  favorites: Favorite[];
  onClose: () => void;
  onRemove: (id: number) => void;
}

export function FavoritesModal({
  favorites,
  onClose,
  onRemove,
}: FavoritesModalProps) {
  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) onClose();
  };

  // Close on Escape key
  React.useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="favorites-title"
    >
      <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full max-h-[80vh] overflow-auto p-6 shadow-xl m-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Heart className="size-6 text-red-600 fill-current" />
            <h3
              id="favorites-title"
              className="text-xl font-bold text-slate-800 dark:text-slate-100"
            >
              Saved Analyses
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
            aria-label="Close modal"
          >
            <X className="size-5 text-slate-500" />
          </button>
        </div>

        {favorites.length === 0 ? (
          <p className="text-slate-400 text-center py-8">
            No saved analyses yet.
          </p>
        ) : (
          <div className="space-y-2">
            {favorites.map((fav) => (
              <div
                key={fav.id}
                className="flex justify-between items-center border-b border-slate-100 dark:border-slate-700 py-3 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors px-2 rounded"
              >
                <span
                  className="truncate w-48 text-slate-700 dark:text-slate-300"
                  title={fav.text}
                >
                  {fav.text}
                </span>
                <span className="text-sm font-semibold text-blue-600 dark:text-blue-400 mx-2">
                  {fav.score.toFixed(0)}/100
                </span>
                <button
                  onClick={() => onRemove(fav.id)}
                  className="text-red-500 text-sm hover:text-red-700 dark:hover:text-red-400 transition-colors"
                  aria-label={`Remove ${fav.text} from favorites`}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}

        <button
          onClick={onClose}
          className="mt-6 w-full py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors font-medium"
        >
          Close
        </button>
      </div>
    </div>
  );
}
