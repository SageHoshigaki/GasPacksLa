# Gas Packs / Pack Haus

Existing React + Vite application, static Pack Haus pages in `public/pack-haus`, and Netlify Functions. `/` opens Pack Haus; `/gaspacks` opens the existing Gas Packs app. Existing feature routes remain in place.

## Local checks

Use Node 22 or newer and install dependencies with `npm ci`.

- `npm run dev`: frontend development.
- `npm run lint`: JavaScript/JSX lint checks.
- `npm test`: Node tests with mocked upstream calls; no live customer records are written.
- `npm run build`: Tailwind generation and production Vite build.
- `npm run preview`: production frontend preview.

Vite alone does not serve `/api/*`. Use Netlify Dev for function integration tests. Local function testing requires `SITE_URL` to match the local origin. Production must use the canonical HTTPS origin. Do not send real inquiries from local smoke tests.

## Retailer inquiry / HubSpot

Pack Haus has a retailer form at `/pack-haus/index.html#retailers`, posting to `/api/retailer-inquiry`. Configure these **server-only** Netlify environment variables:

- `SITE_URL`: canonical HTTPS site origin.
- `HUBSPOT_PRIVATE_APP_TOKEN`: app token with the `forms` scope.
- `HUBSPOT_PORTAL_ID`: numeric HubSpot account ID.
- `HUBSPOT_RETAILER_FORM_ID`: GUID of the retailer form.

Configure that HubSpot form to accept contact fields `firstname`, `lastname`, `email`, `company`, `city`, `state`, and `message`. Match its processing consent text to the website. This form records processing consent only, not a marketing subscription. Confirm field/property configuration and CRM workflows in the target account before launch.

The server calls HubSpot's authenticated form submission endpoint. It validates type, size, required fields, email, consent and origin; ignores a honeypot; times out upstream requests; and never returns tokens, raw provider responses, or contact details. Netlify function rate limiting is configured at five requests per minute per IP/domain. Verify enforcement on the deployed site; local tests do not emulate Netlify's edge limits. Origin checks and the honeypot are defense in depth, not caller authentication.

Missing credentials return 503 and the form keeps entered data. A success message appears only after the server confirms delivery. No live HubSpot calls were made during cleanup.

Reference: https://developers.hubspot.com/docs/api-reference/legacy/marketing/forms/v3-legacy/submit-data-authenticated
Rate limits: https://docs.netlify.com/manage/security/secure-access-to-sites/rate-limiting/

## Identity and admin endpoint hardening

`saveIdentity` and `add-dispensaries` now verify RS256 Clerk session tokens using `CLERK_JWT_PUBLIC_KEY`, `CLERK_ISSUER`, and the authorized party matching `SITE_URL`. Keep the public verification key current when Clerk rotates keys. Dispensary imports additionally require a user ID listed in server-only `ADMIN_CLERK_USER_IDS`. The importer is not a public endpoint.

`clerk-webhook` requires `CLERK_WEBHOOK_SIGNING_SECRET` and verifies the signature and timestamp before database access. Only user creation/update events are handled. Repeated creation events no longer reset approval status. Configure `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` on the server. Database policies and production permissions still need an account-level review.

Legacy Checkr code referenced secret keys in browser code and unsupported direct calls. Those operations now return an explicit unavailable error until an authenticated server integration is implemented. No identity documents are uploaded by that legacy parser.

## Known blockers and follow-up

- The existing tracked `.env` contains payment credential variable names, including `VITE_NOWPAYMENTS_API_KEY`. Treat the payment key as potentially exposed: rotate it with the provider, remove the browser-prefixed value, and review repository history. This cleanup neither prints nor modifies existing credentials and does not rewrite Git history. `.gitignore` now excludes new environment files, but cannot untrack an already tracked file.
- The payment flow trusts client-supplied amounts and references `/api/np-ipn`, which has no implementation in this repository. Production payment verification, authoritative pricing, order authorization, and fulfillment are not verified. Do not treat the success redirect alone as payment proof.
- AdminDashboard displays sample data. The unused older AdminPanel imports a missing dataset and an incorrect stylesheet path; its old sync action supplies no session token. It is not part of the current application route tree and is not production-ready.
- Live Clerk, Supabase, HubSpot, maps, and payment integrations require deployment/account configuration and were not tested with real customer data.

## Pack Haus accounts and catalog

Pack Haus, LAF, Members Only, the story page, and apparel now share an editorial design inspired by https://www.carlossainz.es/en. Photography comes from the existing project assets. Gas Packs pages and styling were not changed in this round.

- `/retailers`: retailer welcome page.
- `/retailers/sign-in/*` and `/retailers/sign-up/*`: Clerk-hosted authentication components, including verification/recovery steps.
- `/retailers/account`: signed-in account and retailer inquiry. Registration does not confer approval, pricing, or admin privileges.
- `/strains`: public catalog with search, brand/type filters, URL-preserved filters, and strain details. It reads the existing public Supabase products catalog; no example inventory or potency claims are inserted. Empty and failed requests have explicit states.

These routes use a separate React entry point and stylesheet so Gas Packs keeps its current presentation and behavior. Existing customer accounts can sign into the retailer area; no new credential store is introduced. No ordering or checkout was added to the new catalog.

The retailer inquiry endpoint now requires a verified Clerk session as well as the earlier validation. Configure CLERK_JWT_PUBLIC_KEY, CLERK_ISSUER and SITE_URL on Netlify along with HubSpot settings. A successful login can be tested locally only if the existing Clerk instance allows that origin. Netlify's fallback serves deep auth paths. Public catalogs remain subject to existing Supabase policies.
