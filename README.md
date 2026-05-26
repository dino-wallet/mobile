# mobile — Dino

Expo React Native app for DinoInsure — AI-powered insurance wallet for Morocco.

## Stack
- Expo SDK 52
- Expo Router (file-based navigation)
- TypeScript
- Zustand (state management)
- Axios (API client)

## Screens
- `(tabs)/wallet.tsx` — Policy portfolio with swipeable cards
- `(tabs)/ask.tsx` — Chat with Dino AI assistant (SSE streaming)
- `policy/[id].tsx` — Policy detail: coverages, exclusions, expiry
- `policy/upload.tsx` — 5-step upload flow with AI extraction

## Running

```bash
npm install
EXPO_PUBLIC_API_URL=http://localhost:8080 npm start
```

## Design Tokens
- Primary: `#16A34A` (Dino green)
- Background: `#F8FAFC`
- Text: `#0F172A`
