# Studio login with Zitadel

`/studio` no longer shows Sanity's login. People sign in with Zitadel, and what
they see in the Studio depends on their Zitadel role.

| Zitadel role       | Sees in the Studio                      |
| ------------------ | --------------------------------------- |
| `site:admin`       | Everything, plus the Vision query tool  |
| `careers:manager`  | Careers                                 |
| `blog:author`      | Blog posts, authors, categories         |

Anyone signed in without one of these roles gets a "No Studio access" page.

## What is enforced and what is not

- **Enforced on the server:** only a valid Zitadel session with one of the three
  roles gets past `/studio` and receives Sanity credentials
  (`/api/studio/session`).
- **UI only:** the per-role content limits. Everyone works through one shared
  Sanity Editor token, which can technically write any document type. Types
  outside a role are hidden from the desk and "create" menu, and open read-only
  with no actions. Enforcing this on Sanity's side needs custom roles, which are
  an Enterprise feature.
- **Attribution:** Sanity's history shows the shared robot for every change. On
  publish, the Zitadel name, email and user ID are stamped into
  `lastEditedBy` on the document.

## Zitadel setup (instance `https://auth-f3kcm3.ch1.zitadel.cloud`)

1. In the **appweave-website** project, create the roles `site:admin`,
   `careers:manager` and `blog:author` (group: `appweave-website`).
2. In project settings, turn on **Assert roles on authentication**.
3. Add an application: type **Web**, auth method **PKCE** (or **Code** if you
   want a client secret).
   - Redirect URI: `https://appweave.tech/api/auth/callback`
   - Post-logout URI: `https://appweave.tech/`
   - For local dev also add `http://localhost:3000/api/auth/callback` and
     `http://localhost:3000/`, and enable dev mode on the app.
4. Grant people the roles under **Authorizations**.

## Sanity setup

1. `SANITY_STUDIO_TOKEN` is the site's single Sanity token: the Studio and the
   contact form both use it. It must have the **Editor** permission
   (sanity.io/manage → project sj9s9yqt → API → Tokens). It replaces the old
   `SANITY_API_WRITE_TOKEN`, which is no longer read.
2. API → CORS origins: `https://appweave.tech` must be listed (it already is if
   the Studio worked before).

## Environment variables (Netlify)

| Variable                 | Value                                                         |
| ------------------------ | ------------------------------------------------------------- |
| `ZITADEL_ISSUER`         | `https://auth-f3kcm3.ch1.zitadel.cloud` (default if unset)     |
| `ZITADEL_CLIENT_ID`      | `404504979752184203` (default if unset)                        |
| `ZITADEL_CLIENT_SECRET`  | Only if the app uses the Code method with a secret            |
| `ZITADEL_PROJECT_ID`     | Only if the app is in a different project from the roles      |
| `AUTH_SECRET`            | 32+ random characters, e.g. `openssl rand -hex 32`            |
| `AUTH_URL`               | `https://appweave.tech` (keeps the redirect URI exact)        |
| `SANITY_STUDIO_TOKEN`    | Editor token, used by the Studio and the contact form          |
| `BREVO_API_KEY`          | For contact form emails, e.g. `your-brevo-api-key`            |
| `CONTACT_NOTIFY_EMAIL`   | Who gets those emails (default `contact@appweave.tech`)       |
| `CONTACT_SENDER_EMAIL`   | Sender verified in Brevo (default `noreply@appweave.tech`)    |
| `CONTACT_SLACK_WEBHOOK_URL` | Slack incoming webhook for contact form alerts. Keep it secret |

Sessions last 8 hours. Signing out of the Studio also signs out of Zitadel.

## If the token leaks

Anyone who can reach the Studio can read the Editor token from the browser.
If someone leaves or the token is exposed, delete it in sanity.io/manage,
create a new one, and update `SANITY_STUDIO_TOKEN`. Because the contact
form uses the same token, it changes for both at once.

`npm run studio` (the standalone Studio on port 3333) still uses Sanity's own
login and is unaffected.
