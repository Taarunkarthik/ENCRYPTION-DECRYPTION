# SecureVault frontend

The React and Vite application for SecureVault. The repository root [README](../README.md) is the canonical guide for Supabase setup, local development, builds, API access, and deployment.

For a quick local run:

1. Copy `.env.example` to `.env` and set `VITE_API_URL`, `VITE_SUPABASE_URL`, and `VITE_SUPABASE_ANON_KEY`.
2. From this directory, run `npm ci` and then `npm run dev`.
3. Open the URL printed by Vite (usually `http://localhost:5173`).

The frontend can also run in guest mode without Supabase credentials; account sign-in and file storage require Supabase.
