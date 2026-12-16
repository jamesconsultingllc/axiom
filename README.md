# Axiom Development Partners

This TanStack Start app uses Cloudflare Workers Builds for development.
The [Lovable editor](https://lovable.dev/projects/899c6971-4445-406e-b948-7217321531da)
syncs with `loveable`. Keep that branch and its history intact.

## Use Gitflow

Branch features from `develop` and send pull requests back to `develop`.
For Lovable updates, merge `origin/loveable` into a feature branch and use a
merge commit for the PR to preserve the shared history. Do not squash, rebase
or delete `loveable`. Production releases from `main` are not configured here.

## Run the site

Use Node.js 22.19 or later and Bun with the committed lockfile. The
`.node-version` file pins Cloudflare builds to Node.js 22, the version this
site is verified on:

```sh
bun install --frozen-lockfile
bun run dev
```

For media in the Vite development server, set `LOVABLE_PREVIEW_HOST` to
`id-preview--899c6971-4445-406e-b948-7217321531da.lovable.app`. Worker builds
download the three public media files, verify their SHA-256 digests in
`hosting/assets.cjs` and serve them locally. Review both the asset pointer
and digest when replacing a file. An unavailable or changed file stops the build.

## Accessibility and security

Every change must meet WCAG 2.1 AA. `bun run test` runs axe on each page and checks text sizes and
focus rings, and `bunx eslint .` applies the jsx-a11y rules. They cannot judge focus order or text
over a photo, so also tab through the change in a browser and check it at 320px wide.

`src/lib/security-headers.ts` sets the security headers for every page, and `public/_headers` sets
them for static files. The Content-Security-Policy blocks scripts, fonts, images and connections
from any site it does not list, so add a new provider there. Inline scripts need the request's
nonce, which `src/start.ts` creates. The policy is left off in Lovable's preview so its editor works.

## Branded email

`src/lib/email/template.ts` renders every Axiom email as HTML and plain text. Pass
`audience: "customer"` or `"internal"` and only the sections that email needs.
`bun scripts/email-preview.ts <output folder>` writes samples and the fill-in version
without sending anything.

The inquiry notification carries its logo as an inline attachment, because many mail apps block
linked images. An email rendered with `attachedLogo` must be sent with that attachment.

Other images load from `https://axiom.jamesconsulting.biz/email/`. Sent emails keep using those
addresses, so add a new file name instead of replacing or removing an image.

The contact form emails each inquiry to the owner and keeps no copy. It does not use the
Supabase project that Lovable created. Until all of these are in place, it tells the visitor to
use the email link instead:

- `TURNSTILE_SITE_KEY` and `TURNSTILE_HOSTNAMES`, set under `vars` in `wrangler.jsonc`. Previews
  do not inherit them, so they have their own copy under `previews`. Hostnames are separated by
  commas, and `*.example.com` allows every subdomain.
- A `send_email` binding named `EMAIL`. The sending domain must be set up in Cloudflare Email
  Service in the Worker's own account.
- Three secrets, never stored in this repository:
  - `TURNSTILE_SECRET`, the secret of that same widget.
  - `CONTACT_EMAIL_FROM`, an address on the sending domain.
  - `CONTACT_EMAIL_TO`, the inbox that receives inquiries, or several separated by commas. Everyone
    listed sees the other addresses.

Set each secret with `wrangler secret put` for the Worker, `wrangler preview base-config secret put`
for new previews and `wrangler preview secret put` for an existing one. Deploys leave secrets alone
but overwrite plain variables set in the dashboard.

`hosting/setup.cjs` holds the same public values and must match `wrangler.jsonc`.

## Cloudflare Workers: development only

`axiom-1498638670-dev` serves `axiom.jamesconsulting.biz` in James Consulting LLC.
The reviewed `wrangler.jsonc` points to Nitro's server and public build outputs.
Never deploy the raw `public` directory or use an unqualified deploy command.

```sh
bun run test
node --test hosting/setup.test.cjs
bun run build
npx --yes wrangler@4.173.1 deploy --config wrangler.jsonc --env dev --dry-run
```

For local verification, run `npx --yes wrangler@4.173.1 dev --local --config wrangler.jsonc --env dev`.
Check the home page, deep links, logo, architecture image and company profile.

### First publication

Use a clean checkout at the freshly fetched `origin/develop` after review.
Run `npx --yes wrangler@4.173.1 login` and `npx --yes wrangler@4.173.1 whoami`.
Confirm the account and set `CLOUDFLARE_ACCOUNT_ID` in this shell only to the
James Consulting LLC account ID. Confirm the Worker and hostname are unused
and the account has a workers.dev subdomain. Do not replace existing resources.

Only after approval, run `node hosting/setup.cjs cloudflare --provision dev`.
This rebuilds the site and publishes it publicly, including the custom domain,
DNS and certificate. Do not run the template's two-Worker provisioning command.

### Connect Workers Builds

Authorize the [Cloudflare Workers and Pages GitHub App](https://developers.cloudflare.com/workers/ci-cd/builds/git-integration/github-integration/)
for `jamesconsultingllc/axiom` without removing other repository grants.
In the dev Worker's **Settings > Builds**, connect the repository root using
a dedicated build token. Set the live branch to `develop` and enable preview
builds. No GitHub Actions workflow or GitHub deployment credentials are needed.

Replace the dashboard defaults, an empty build command and bare
`npx wrangler deploy` and `npx wrangler preview`. This Worker's configuration
lives under `env.dev`, so the defaults have nothing to build or deploy.

- Build: `bun install --frozen-lockfile && bun run build`
- Deploy: `npx wrangler@4.173.1 deploy --config wrangler.jsonc --env dev`
- Preview: `npx wrangler@4.173.1 preview --config wrangler.jsonc --env dev`

Use a feature PR to verify that Cloudflare posts a separate preview URL and
the live domain remains unchanged.

Each Preview is named after its branch, so `feature/contact-email` is served at
`feature-contact-email.axiom.jamesconsulting.biz`. The dev domain's route sets
`previews_enabled` in `wrangler.jsonc` for this; it takes effect on the next
`deploy`. The workers.dev address
`feature-contact-email-axiom-1498638670-dev.james-consulting-llc.workers.dev`
keeps working. Cloudflare creates the wildcard DNS record and certificate when
the first Preview is created, and the certificate can take a few minutes.

Preview URLs are public by default. Only workers.dev previews get an
`X-Robots-Tag: noindex` header automatically; protect the custom-domain ones
with Cloudflare Access or a header if they should stay out of search results.
