# Next-Path platform

Next.js website with Supabase email/password authentication and a first marketplace workspace.

## Environment variables

Set these in Vercel (Production, Preview, Development):

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

Never put a Supabase secret/service-role key in a `NEXT_PUBLIC_` variable or commit it to GitHub.

## Database requirements

The Supabase project must have the `profiles`, `providers`, `services`, and `service_requests` tables and the Row Level Security policies from the Next-Path setup SQL already run in the SQL Editor. The `profiles` table should have an `auth.users` insert trigger that creates a profile using `full_name` and `account_type` user metadata.

New provider listings start with `verification_status = 'pending'`. An administrator must review and approve a provider in Supabase before its services are publicly searchable or customers can request them. This starter does not provide an admin approval screen, payment processing, identity verification, or live chat.

## Local development

```bash
npm install
npm run dev
```
