
# IDBI Sakhi AI — Implementation Plan

Enterprise-styled AI wealth management demo for IDBI Bank with real auth (Lovable Cloud/Supabase) + real AI chat (Lovable AI Gateway / Gemini). Financial data is mocked (single demo customer: Rajesh Kumar) since no real core banking integration exists.

## Design

- IDBI Green `#00843D` primary, white / light gray surfaces, glassmorphism cards, subtle Framer Motion.
- Font: Inter + a display face for headings.
- Mobile-first responsive; bottom-tab navigation on mobile, sidebar on desktop.
- 2D animated Sakhi avatar (SVG illustration with idle breathing, blink, speaking pulse driven by Framer Motion + Web Speech API TTS).

## Backend (Lovable Cloud / Supabase)

Enable Lovable Cloud.

Tables:
- `profiles` (id → auth.users, full_name, phone, preferred_language, accessibility_mode)
- `chat_threads` (id, user_id, title, created_at)
- `chat_messages` (id uuid, thread_id, role, content jsonb, created_at)
- `reminders` (id, user_id, type, title, due_date, amount, done)
- `goals` (id, user_id, type, target_amount, current_amount, target_date)

RLS: user-owned rows only (`auth.uid()`). Standard GRANTs to `authenticated` + `service_role`.

Auth: email+password + Google OAuth (via `lovable.auth.signInWithOAuth`). Managed `_authenticated` layout guards the app. Public routes: `/auth`, `/` (redirects).

## AI (Lovable AI Gateway)

- Chat model: `google/gemini-3-flash-preview` (multilingual — English/Hindi/Tamil/Telugu/Kannada via system prompt).
- Server route `src/routes/api/chat.ts` streams via AI SDK + gateway helper (`src/lib/ai-gateway.server.ts`).
- Server functions for structured AI:
  - `generateWellnessInsights` — takes mock financial snapshot, returns recommendations.
  - `generateSpendingInsights` — narrative on spending categories.
  - `generateWealthRecommendations` — FD/SIP/insurance suggestions.
- System prompt scopes Sakhi to IDBI banking + personal finance, refuses off-topic.
- Voice: browser Web Speech API for STT + TTS (free; no ElevenLabs key needed for demo).

## Routes

```
src/routes/
  __root.tsx                 (updated head meta: IDBI Sakhi AI)
  index.tsx                  (marketing landing → CTA to /auth or /dashboard)
  auth.tsx                   (login/signup, email+password, Google, mobile+OTP placeholder)
  _authenticated/
    route.tsx                (managed gate)
    dashboard.tsx            (wealth overview, wellness score, charts)
    sakhi.tsx                (avatar + chat, multilingual selector, voice)
    wellness.tsx             (circular gauge + AI recommendations)
    advisor.tsx              (FD/SIP/insurance recommendations)
    spending.tsx             (category breakdown + AI insights)
    portfolio.tsx            (pie + allocation)
    goals.tsx                (CRUD goals, AI-suggested SIP)
    reminders.tsx            (CRUD reminders)
    settings.tsx             (language, accessibility mode toggle)
```

Shared `AppShell` with sidebar/bottom-nav, header (user menu, language switch, accessibility toggle).

## Mock Data

`src/lib/mock-data.ts` — Rajesh Kumar profile, monthly transactions (6 months), holdings, loans. All pages read from this. Wellness score computed client-side from formula (savings rate, debt ratio, EF months, diversification).

## Accessibility Mode

Global Zustand store toggles a `data-accessibility` attribute on `<html>` → larger text, higher contrast tokens, focus rings, larger tap targets.

## Charts

Recharts: area (wealth growth), pie (allocation), bar (spending), radial (wellness gauge).

## Deliverables per page

Each protected page: page-specific `head()` metadata, loading skeleton, empty/error states, Framer Motion entrance.

## Tech setup

- Install: `zustand`, `recharts`, `framer-motion`, `react-markdown`, `ai`, `@ai-sdk/react`, `@ai-sdk/openai-compatible`, `eventsource-parser`.
- Chat UI uses AI Elements (`conversation`, `message`, `prompt-input`, `shimmer`).
- Ensure `LOVABLE_API_KEY` is provisioned.

## Out of scope (noted for later)

- Real core banking integration
- HeyGen 3D avatar (2D animated illustration instead)
- ElevenLabs (browser TTS instead)
- Real OTP SMS (email/password + Google OAuth used)
- Face/biometric auth (UI placeholder only)

Ready to build on approval.
