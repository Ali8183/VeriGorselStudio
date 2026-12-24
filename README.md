# VeriGörsel Studio
A React and TypeScript charting interface developed with Google AI Studio. Follow a visualization from [App.tsx](App.tsx) through the [Gemini service](services/geminiService.ts) to [ChartRenderer](components/ChartRenderer.tsx).

## Local setup
1. Install Node.js and run `npm install`.
2. Set `GEMINI_API_KEY` in an untracked `.env.local` for local experiments.
3. Run `npm run dev` and open the Vite address.

Use synthetic data for experiments. Keep API credentials out of public client bundles and route model requests through a server before public deployment.

[Original AI Studio project](https://ai.studio/apps/drive/1rcTFKgDJt3PNqsTHEWT7WZw9bflAzz3z)
