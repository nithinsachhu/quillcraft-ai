# QuillCraft AI

A free, client-side AI writing suite powered by the Google Gemini API (`gemini-3.5-flash-lite`), featuring a Grammar Checker with 8 tone/style modes, Paraphraser, AI Humanizer, AI Detector, Summarizer, Translator, Citation Generator, Writing Flow Studio, and Local Projects manager.

## Folder Structure

```text
quillcraft-ai/
├── index.html          # Main application layout and modals
├── css/
│   └── styles.css      # Custom scrollbars, diff highlights, shimmer & error underlines
├── js/
│   ├── state.js        # Tool definitions, modes, and reactive state
│   ├── api.js          # Gemini API integration, API key modal & diff utilities
│   ├── views.js        # HTML view renderers for all 10 tools
│   └── app.js          # Router, localStorage persistence & tool action handlers
├── vercel.json         # Clean static deployment configuration for Vercel
└── README.md           # Project overview and deployment instructions
```

## Quick Deployment (GitHub + Vercel)

1. Push the contents of `quillcraft-ai/` to the root of a GitHub repository.
2. Import the repository at [vercel.com/new](https://vercel.com/new) and click **Deploy**.
3. Open your live site, click **Set Free API Key** in the top bar, and paste a free key from [Google AI Studio](https://aistudio.google.com/apikey).
