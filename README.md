# Anthropic via Vercel AI Gateway: tags + caching

Shows that Claude calls billed on Vercel AI Gateway credits (no BYOK) keep per-app cost attribution (`tags`) and prompt caching (`caching: 'auto'`), and measures the saving. See `HOW-IT-WORKS.md` for a plain-English walkthrough.

1. Run `vercel link` and then `vercel env pull`. This writes `VERCEL_OIDC_TOKEN` to `.env.local`. The token expires after about 12h, so pull again if requests fail to authenticate. You don't need an Anthropic key.
2. `npm install`
3. `npm run generate`: two apps send 3 requests each, once with caching and once without. It prints a run ID at the end.
4. Wait a few minutes, then run `npm run report -- <run id>`: spend by tag for that run, plus the cost with caching, without it, and the saving. Reporting needs a Pro or Enterprise plan.
