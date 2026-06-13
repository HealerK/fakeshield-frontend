# FakeShield — Frontend

React + Vite single-page app for the FakeShield fake-news detection system. It submits text or a URL to the FastAPI backend and visualizes the verdict: credibility gauge, LIME word-level highlights, stylistic clickbait indicators, scraped-article preview, translation notice, plus local-storage history and favorites.

The backend lives in `../../FastAPI` — see its README for the full architecture and API reference.

> Originally scaffolded from a Figma Make export: https://www.figma.com/design/nc6lL6f9HmmMyoLJo7JAw3/Wireframe-Fake-News-Detection

## Running the app

1. **Start the backend first** (in `../../FastAPI`):

   ```bash
   pip install -r requirements.txt
   python main.py        # http://127.0.0.1:5000
   ```

2. **Start the frontend** (in this directory):

   ```bash
   npm i
   npm run dev           # http://localhost:5173
   ```

The Vite dev server proxies `/api/*` to `http://127.0.0.1:5000` (see [vite.config.ts](vite.config.ts)), so no CORS configuration is needed during development. For a production build (`npm run build`), set `VITE_API_BASE_URL` to the deployed backend URL.

## Key source files

| File | Purpose |
|------|---------|
| `src/app/App.tsx` | State, analysis orchestration, history/favorites persistence |
| `src/services/api.ts` | Typed API client with timeout + error handling |
| `src/app/components/Analyzer.tsx` | Text/URL input card with sample headlines |
| `src/app/components/Results.tsx` | Verdict card: gauge, LIME highlights, charts, metadata |
| `src/hooks/useLocalStorage.ts` | Persistent state hook for history and favorites |

## Notes

- A prediction can take several seconds: the backend runs ~1,000 LIME perturbation inferences per request to produce the word-level explanation.
- Non-English input is auto-translated to English before classification; the UI shows both the original text and the translated text that was analyzed.
