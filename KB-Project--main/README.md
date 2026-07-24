<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/f22182d1-a2ef-4049-b55d-447091ec1558

## Run Locally

**Prerequisites:**  Node.js

1. Install dependencies:
   `npm install`
2. Copy [.env.example](.env.example) to `.env.local` and fill in the required values
3. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
4. Run the app:
   `npm run dev`

## Deploy

This app is ready for standard Node-based hosting. A production Dockerfile and Render config are included.

Required environment variables:
- `GEMINI_API_KEY`
- `PORT` (optional, defaults to 3000)
- `HOST` (optional, defaults to 0.0.0.0)
- Firebase client variables prefixed with `VITE_FIREBASE_`
