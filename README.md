# LLM Comparison Tool

A beautiful, interactive web application for comparing precomputed outputs from different LLM models across various configurations (languages, web search settings).

## Features

- Compare outputs from multiple LLM models side-by-side
- Filter by model, language (Dutch/English), and web search settings
- Clean, elegant design optimized for readability
- Static data - no API calls from the frontend
- Easy to extend with new models or prompts

## Setup

1. Install dependencies:
```bash
npm install
```

2. Set up your OpenRouter API key in `.env`:
```
OPENROUTER_API_KEY=your_api_key_here
```

3. Precompute LLM responses:
```bash
npm run precompute
```

This will fetch responses from OpenRouter API for all configured models and save them to `data/responses.json`.

## Development

Run the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Adding New Models

To add new models, edit `scripts/precompute-responses.ts` and add the model ID to the `models` array:

```typescript
const models = [
  "google/gemini-2.5-pro",
  "openai/gpt-5.1",
  "anthropic/claude-sonnet-4.5",
  "your-new-model-id", // Add here
];
```

Then update the `modelDisplayNames` object in `app/page.tsx` to add a display name:

```typescript
const modelDisplayNames: Record<string, string> = {
  "google/gemini-2.5-pro": "Gemini 2.5 Pro",
  "openai/gpt-5.1": "GPT-5.1",
  "anthropic/claude-sonnet-4.5": "Claude Sonnet 4.5",
  "your-new-model-id": "Your Model Name", // Add here
};
```

Run `npm run precompute` again to fetch responses for the new model.

## Adding New Prompts

To add new prompts, edit `scripts/precompute-responses.ts` and add entries to the `prompts` object:

```typescript
const prompts = {
  dutch: "Your Dutch prompt here",
  english: "Your English prompt here",
};
```

The script will automatically generate responses for all combinations of models × languages × search settings.

## Deployment to Vercel

1. Push your code to GitHub
2. Connect your GitHub repository to Vercel
3. Vercel will automatically detect Next.js and deploy
4. The `data/responses.json` file will be included in the deployment (it's committed to git)
5. Your `.env` file with the API key stays local - it's not deployed

The app is fully static after the responses are precomputed, so no environment variables are needed in Vercel.

## Project Structure

- `app/page.tsx` - Main comparison interface
- `scripts/precompute-responses.ts` - Script to fetch responses from OpenRouter API
- `data/responses.json` - Precomputed LLM responses (committed to git)
- `lib/types.ts` - TypeScript type definitions

## Notes

- The API key is only used during the precompute step, not in the deployed app
- All responses are static and stored in `data/responses.json`
- The app is designed to be shared publicly without requiring login or API access
- If web search doesn't work with the current API format, you may need to adjust the `transforms` parameter in `scripts/precompute-responses.ts` based on OpenRouter's current API documentation

