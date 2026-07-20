# Momo

Momo is a gamified budgeting app built with Expo and React Native. It connects
spending and savings progress to a virtual character whose health reflects the
user's financial habits.

## Features

- Monthly spending and savings dashboard
- Transaction categorization
- Goals, XP, badges, and character progression
- Supabase authentication, database, and Edge Functions
- Plaid account linking and transaction sync
- AI-generated character check-ins

## Local setup

1. Install Node.js and run `npm install`.
2. Copy `.env.example` to `.env.local`.
3. Add your Supabase project URL and anon key.
4. Configure server-only Plaid, Supabase service-role, and Anthropic credentials
   through Supabase's secret manager.
5. Run `npm start`.

## Security

Only variables beginning with `EXPO_PUBLIC_` are bundled into the mobile app.
Plaid secrets, Supabase service-role credentials, and AI provider keys must stay
server-side. Do not commit local environment files, database exports, or logs.

This repository contains application code and database migrations, but no live
bank data or production credentials.
