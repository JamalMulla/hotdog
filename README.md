# Hotdog or Not — Enterprise

Upload a photo, find out if it's a hotdog. Built for teams.

**Live:** https://hotdog-sepia-delta.vercel.app

## What it does

- **Classify** one image or a batch. On a phone you can take a photo directly.
- **History** is an audit log of every classification: who ran it, which model, how confident it was, and whether a person marked it right or wrong. Click an image to expand it. It exports to CSV.
- **Dashboard** shows usage, hotdog rate, accuracy from that feedback, response times and real costs per model and per user.
- **Settings** set the team's model and whether to require zero data retention.
- **Members** is where admins manage roles.

## Decisions

- **What counts as a hotdog.** A sausage in a bun, including cartoons and drawings. Corn dogs don't count. The prompt is one line, and admins can edit it in Settings. The reply format stays in code (`src/config/prompts.ts`) so an edit can't break parsing, and every classification records the prompt it ran with.
- **Haiku is the default model.** I ran 25 labelled images through Claude Haiku 5.5 and GPT-6 Luna. Both got 24 right, and with zero data retention on, Haiku was about three times faster.
- **Model details come from OpenRouter.** `src/config/models.ts` only lists the models we offer. Names, prices and ZDR availability are fetched live and cached for an hour, so a retired model drops out instead of breaking.
- **Zero data retention is on by default.** It's the setting an enterprise would expect. Models without a ZDR provider are greyed out and rejected by the API while it's on.
- **Sign in with Google** through Firebase Auth. Everyone who signs in joins one team. The API verifies the Firebase ID token on every request against Google's public keys, so there's no service account key to manage. Restricting sign-in to a company domain would be a one-line check.
- **Admins and members.** Members classify with the team's model and only see their own history, dashboard and export. Admins see everything, choose the model, prompt and data retention, and change people's roles. The API enforces all of this, not just the UI. Everyone joins as a member. So that reviewers can try both sides, the header has a demo switch that lets you change your own role; in a real deployment that would go, and roles would come from an admin or the identity provider.
- **Images are resized in the browser** to 1024px JPEG before upload. Phone photos are often bigger than Vercel's 4.5 MB request limit, iPhone HEIC gets converted, and location metadata is stripped.
- **Rate limiting** is a Vercel Firewall rule: 60 classifications a minute per IP, so a script can't burn through the model budget. It lives in the Vercel project rather than the code, and an in-memory limiter wouldn't work across serverless instances anyway.

## Stack

Next.js 16, Tailwind and shadcn/ui on Vercel. Firebase Auth for sign-in, Supabase for Postgres and image storage, OpenRouter for the models.

## Running it locally

```sh
npm install
vercel env pull .env.local   # or copy the variables from src/config/env.ts
npm run dev
```

The database schema is in `supabase/migrations/`.

## What I'd do next

- Multiple teams, and SAML SSO for companies on Okta or Azure AD, with roles mapped from their groups instead of the demo switch.
- Upload originals straight to storage with signed URLs and resize on the server, so the audit log keeps the full image.
- Run the labelled eval set in CI whenever the prompt or default model changes.
- Use the 👎 feedback to build a set of hard cases for that eval.
