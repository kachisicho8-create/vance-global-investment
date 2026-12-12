# Vance Global Investment

A responsive information and account-access website built with React and Vite. It includes Supabase email/password registration, sign-in, sign-out, and password recovery. It does not offer investment products or handle customer funds.

## Development

```bash
npm install
cp .env.example .env.local
npm run dev
```

For account access, create or select a Supabase project and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env.local`. For GitHub Pages, add the same names under **Repository Settings → Secrets and variables → Actions → Variables**, then run the `Deploy site to GitHub Pages` workflow. These are public client configuration values; never add a Supabase service-role key to the site or workflow.

In Supabase Authentication settings, set the site URL and allowed redirect URL to `https://kachisicho8-create.github.io/vance-global-investment/`. Configure email confirmation and password recovery before enabling account registration. Authentication is handled by Supabase Auth; the site does not store raw passwords.

## Production build

```bash
npm run build
```

This website is informational and provides account access only. It has no customer profile database, investment account, portfolio data, balances, deposits, withdrawals, or investment transactions.

## GitHub Pages

The `Deploy site to GitHub Pages` workflow builds and publishes the site on pushes to `main`. GitHub Pages must be available and enabled for the repository.
