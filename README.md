# OfferUp MVP

Full-stack marketplace MVP with Next.js 16, Supabase, and shadcn/ui.

<p align="center">
  <a href="#features"><strong>Features</strong></a> ·
  <a href="#tech-stack"><strong>Tech stack</strong></a> ·
  <a href="#clone-and-run-locally"><strong>Clone and run locally</strong></a> ·
  <a href="#deploy-to-vercel"><strong>Deploy to Vercel</strong></a> ·
  <a href="#project-structure"><strong>Project structure</strong></a> ·
  <a href="#feedback"><strong>Feedback</strong></a>
</p>

## Features

- **Auth** — Email/password signup and login with Supabase Auth (cookie-based sessions)
- **Dashboard** — Layout with sidebar navigation; auth guard redirects unauthenticated users to login
- **Listings** — Grid view, detail view, and create form with full CRUD
- **Image upload** — Client-side upload to Supabase Storage (listing-images bucket); up to 5 images per listing with previews
- **Profile** — Page showing account info and the user’s own listings
- **Stack** — Next.js 16 (App Router), Supabase (Auth, PostgreSQL, Storage, RLS), [shadcn/ui](https://ui.shadcn.com/), [React Hook Form](https://react-hook-form.com/), [Zod](https://zod.dev/), [Tailwind CSS](https://tailwindcss.com)

## Tech stack

- **Next.js 16** — App Router, Server Actions
- **Supabase** — Auth (email/password), PostgreSQL (profiles, listings), Storage (listing-images), Row Level Security
- **UI** — shadcn/ui, Tailwind CSS, Lucide icons
- **Forms** — React Hook Form, Zod validation

## Clone and run locally

**Prerequisites:** Node.js, a [Supabase](https://supabase.com) project.

1. Clone this repo and install dependencies:

   ```bash
   git clone <this-repo-url>
   cd offer-up-mvp
   npm install
   ```

2. In the [Supabase Dashboard](https://database.new):
   - Run the [supabase-setup.sql](supabase-setup.sql) script in the SQL Editor (creates `profiles` and `listings` tables, RLS, triggers, storage policies).
   - In **Storage**, create a **public** bucket named `listing-images`.
   - In **Auth → Providers → Email**, turn off **Confirm email** (so signup works without verification for local dev).

3. Copy `.env.example` to `.env.local` and set your Supabase credentials:

   ```env
   NEXT_PUBLIC_SUPABASE_URL=<your-project-url>
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<your-anon-or-publishable-key>
   ```

   Find these in your project’s [API settings](https://supabase.com/dashboard/project/_/settings/api).

4. Start the dev server:

   ```bash
   npm run dev
   ```

   The app runs at [http://localhost:3000](http://localhost:3000). The root path redirects to `/listings` when signed in and `/login` when not.

**Routes:** `/login`, `/signup`, `/listings`, `/listings/create`, `/listings/[id]`, `/profile`.

## Deploy to Vercel

Clone this repository to your GitHub, then [import the project in Vercel](https://vercel.com/new). Add the same environment variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`) in the Vercel project settings. You can optionally use the [Supabase Vercel Integration](https://supabase.com/docs/guides/platform/vercel-integration) to attach a Supabase project and have env vars set automatically.

## Project structure

- `app/` — Next.js App Router: `(auth)` (login, signup), `(dashboard)` (listings, profile), root redirect
- `actions/` — Server actions: `auth.ts`, `listings.ts`, `profile.ts`
- `components/` — Forms (signup, login, listing), layout (sidebar), listings (grid, card, detail), shared (image-upload)
- `lib/` — Supabase client/server helpers, validation schemas (Zod)

For architecture details and a full build outline, see [offerup-mvp-implementation-plan.md](offerup-mvp-implementation-plan.md).

## Feedback

Open an issue in this repository for bugs or feature requests.
