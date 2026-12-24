# Snapbuilt Web Pages

Implement exactly the screenshot and nothing else

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://snapbuilt-web-pages.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/a968e8cc-f2db-458a-994a-49becff9facb).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

To test the Cloudflare Worker locally, build first and run Wrangler with the
root `.dev.vars` file explicitly. Nitro generates Wrangler's config under
`.output/server`, and Wrangler resolves `--env-file` relative to that config.

```sh
npm run build
npm run dev:wrangler
```

### Supabase environment

Local development requires `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`.
Private menu-image links also require a server-only `SUPABASE_SERVICE_ROLE_KEY`
or Supabase `SUPABASE_SECRET_KEY`. Put these values in your untracked local
`.env` file for Vite, and in root `.dev.vars` for Wrangler; do not use a
privileged key for any `VITE_` variable or expose it to browser code.

For Cloudflare deployments, configure the URL and publishable key as runtime
variables. Add the privileged key with
`wrangler secret put SUPABASE_SERVICE_ROLE_KEY` (or use
`wrangler secret put SUPABASE_SECRET_KEY` consistently).
Obtain keys from your Supabase project's **Settings → API Keys** page.
Updated production deployment configuration.
