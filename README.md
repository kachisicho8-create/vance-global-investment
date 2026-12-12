# Vance Global Investment

A responsive investment website prototype built with React and Vite. Includes sample plan tiers from $100 to $100,000, a hypothetical projection calculator requiring a visitor-entered annual rate assumption, transparent notices for unpublished plan terms, and demo-only wallet deposit/withdrawal forms.

## Development

```bash
npm install
cp .env.example .env.local
npm run dev
```

For real email/password sign-in, create a Supabase project and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env.local`. For GitHub Pages, add the same names under **Repository Settings → Secrets and variables → Actions → Variables**, then rerun the `Deploy site to GitHub Pages` workflow. These are public client configuration values; never add a Supabase service-role key to the site or workflow.

In Supabase Authentication settings, set the site URL and allowed redirect URL to `https://kachisicho8-create.github.io/vance-global-investment/`. Configure email confirmation and password recovery before inviting users. Registration, login, sign-out, and password reset use Supabase Auth; the site does not store raw passwords.

## Production build

```bash
npm run build
```

This project remains a front-end demonstration for investments and wallets. No balances, deposits, withdrawals, or investment transactions are implemented. Do not accept customer funds until the relevant legal, compliance, payment, and security requirements have been addressed. Investment returns are not guaranteed and may result in loss.

## GitHub Pages

The `Deploy site to GitHub Pages` workflow builds and publishes the site on pushes to `main`. GitHub Pages must be available and enabled for the repository. The published page is a public demonstration only and does not accept investments or process transactions.
