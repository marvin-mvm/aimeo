# Aimeo

**aimeo.ai** — AI personas for real people and businesses. Aimeo generates a rich, structured AI persona from a person's or business's public footprint (profile, social links, website), makes it searchable through an AI search layer, and lets visitors talk to a credit-metered personal chatbot for each persona.

> **Provenance:** the live product's real history, curated to 14 milestone commits from the original ~1,500 AI-assisted working commits. The Supabase key in the client is the public anon key by design; authorization is enforced server-side (RLS + edge functions).

## How it works

```
public footprint (profile, socials, website)
        │  scrape-website · verify-social-link (two-step Facebook claim)
        ▼
generate-persona ── validation & rule enforcement (schema-checked output)
        ▼
AI search layer ── ai-search / -persona / -products / -services / -offers / -asks
        ▼
personal-chatbot per persona ── chatbot-credit-manager (server-side metering)
```

## What's architecturally interesting

- **Credits as the safety rail.** Every AI call (search, persona generation, image generation, chatbot) is metered server-side by `credit-manager` / `chatbot-credit-manager` edge functions — documented safeguards in [docs/CREDIT_SYSTEM_SAFEGUARDS.md](docs/CREDIT_SYSTEM_SAFEGUARDS.md). The client never computes entitlement.
- **Persona generation as a validated contract.** Generation output is schema-validated and rule-enforced (two hardening passes visible in the history) — the fix for "LLM output drift" is a contract, not a better prompt.
- **Identity claims.** Two-step social verification (`verify-social-link`) so a persona can be claimed only by the person it describes.
- **Real payments.** PayPal orders, capture, webhooks, transaction references for reconciliation, and cancellation handling ([docs/BILLING_HISTORY_FIX.md](docs/BILLING_HISTORY_FIX.md), [docs/SUBSCRIPTION_VALIDATION_FIX.md](docs/SUBSCRIPTION_VALIDATION_FIX.md)).
- **SEO plumbing.** SEO-friendly persona URLs, a generated sitemap edge function, and link-preview correctness for shared persona pages.

## Stack

React 18 + Vite + TypeScript + shadcn/ui · Supabase (Postgres/RLS, Auth, 26 Deno edge functions) · PayPal · AI persona/search/chat/image generation behind credit gates.
