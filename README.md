# Kyamzz Snippet

A fast, minimal code-sharing platform built with Next.js, TypeScript, and Supabase.

## Stack
- Next.js App Router + TypeScript
- Tailwind CSS v4
- Supabase Auth (GitHub OAuth only)
- Supabase Postgres with Row Level Security
- Vercel deployment

## Local setup
1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env.local`.
3. Add your Supabase project URL and publishable key.
4. Run the SQL in `supabase/schema.sql` in Supabase SQL Editor.
5. Configure GitHub OAuth in Supabase Auth (see below).
6. Start the app: `npm run dev`

## GitHub OAuth
In Supabase Dashboard → Authentication → Sign In / Providers → GitHub:
- Enable GitHub.
- Add the GitHub OAuth App Client ID and Client Secret.
- Set the GitHub OAuth callback URL shown by Supabase in the GitHub OAuth App.
- Add local and production URLs to Authentication → URL Configuration:
  - `http://localhost:3000/auth/callback`
  - `https://YOUR-VERCEL-DOMAIN/auth/callback`

Disable every other sign-in provider if GitHub-only authentication is required.

## Vercel
Import this repository into Vercel and add:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `NEXT_PUBLIC_SITE_URL`

Connect the GitHub repository to Vercel to enable deployments on pushes.

## Security notes
- Snippet code is rendered as escaped text, never executed.
- RLS restricts private snippets and write operations to their owner.
- Never expose Supabase secret/service-role keys in client-side environment variables.
- Configure a strict Content Security Policy before production; test OAuth, RLS, and rate limits before opening public submissions.
