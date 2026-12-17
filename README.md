# Next-Path — Live Website Starter

This is the first deployable Next.js website foundation for Next-Path. It includes a responsive homepage, service discovery UI, branch sections, proposed subscription pricing, and a registration-of-interest form that stores data in Supabase once configured.

## Important status
- This is a launch starter, not a complete marketplace.
- Search currently filters the sample service categories shown on the page; it does not yet search a verified provider database.
- No customer/provider accounts, quote-request messaging, subscription billing, or provider verification are implemented yet.
- Proposed subscription amounts are displayed as ideas only. No payments are collected.
- Do not advertise this as a fully operating service marketplace until provider workflows, security, and privacy controls are built and tested.

## Requirements
- Node.js 20 or newer
- A Supabase project
- A Vercel account for hosting (an adult/guardian may need to help with account and service agreements)

## Run locally
1. Install Node.js 20+.
2. Extract this folder.
3. In this folder, run `npm install`.
4. Copy `.env.example` to `.env.local`.
5. Add your Supabase Project URL and anon/public key to `.env.local`.
6. In Supabase SQL Editor, run `supabase/schema.sql`.
7. Run `npm run dev` and open http://localhost:3000.

## Publish on Vercel
1. Create a GitHub repository and upload this project (do not upload `.env.local`).
2. Sign in to Vercel and choose **Add New → Project**, then import the repository.
3. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in Vercel Project Settings → Environment Variables.
4. Deploy. Vercel will provide a public preview URL.
5. Test the deployed form and mobile layout. Later, connect a custom domain.

## Security
- Never put a Supabase service-role key, passwords, or private API secrets in browser code or GitHub.
- Keep database row-level security enabled.
- Before launch, add privacy policy, terms, abuse/reporting flow, account deletion, secure auth, admin review, and provider verification.
