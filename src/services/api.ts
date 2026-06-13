// In dev the Vite proxy forwards /api → http://127.0.0.1:5000 (see vite.config.ts).
// For a production build, set VITE_API_BASE_URL to the deployed backend URL.
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "/api";

export interface ArticleMetadata {
  title: string;
  authors: string[];
  publish_date: string;
  top_image: string;
  domain: string;
}

export interface StylingFeatures {
  uppercase_ratio: number;
  exclamations: number;
  questions: number;
  is_clickbait: boolean;
}

export interface PredictNewsResponse {
  label: string;
  confidence: number;
  probability_fake: number;
  key_signals?: string[];
  lime_explanation?: { word: string; score: number }[];
  original_text?: string;
  metadata?: ArticleMetadata;
  styling?: StylingFeatures;
  translated_text?: string;
  detected_language?: string;
  was_translated?: boolean;
}

// LIME runs ~1000 model inferences per request, so allow a generous timeout.
const REQUEST_TIMEOUT_MS = 120_000;

export async function predictNews(text: string): Promise<PredictNewsResponse> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${API_BASE_URL}/predict`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ text }),
      signal: controller.signal,
    });

    if (!response.ok) {
      let detail = `Prediction failed (HTTP ${response.status})`;
      try {
        const errorData = await response.json();
        if (errorData?.detail) detail = errorData.detail;
      } catch {
        // non-JSON error body — keep the generic message
      }
      throw new Error(detail);
    }

    return (await response.json()) as PredictNewsResponse;
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new Error("Analysis timed out. The server may be busy — try again.");
    }
    if (error instanceof TypeError) {
      throw new Error("Cannot reach the backend. Is the FastAPI server running?");
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}
