# IRONPULSE — Workout, Steps & Stepwise Calorie Tracker

A fast, zero-build, 100% free web app (iPhone Home-Screen PWA + Vercel + Free Upstash Redis Cloud Sync) to track gym & cardio workouts, tag **Trainer** vs **Self** days, log body weight & daily steps, sync **Apple Health**, and calculate **stepwise calories burnt** per set & per rep.

## Highlights

- **Exhaustive Exercise Catalog**: **124 gym exercises** (including Pectoral Fly / Pec Deck, Reverse Pectoral Fly, Cable Flyes, Machines, Free Weights, Smith Machine, Core & Full Body) + **23 cardio types** (Walking, Incline Walk, Running, Swimming, Cycling, Rowing, Stair Climber, HIIT, Boxing, Sports) + custom exercise creator.
- **Built for 15-Second Daily Adoption**: 1-tap Push/Pull/Legs/Upper/Full Body/Cardio templates, **Repeat Last Session**, automatic previous-weight memory, thumb-friendly `−`/`+` steppers, and zero fluff (no coach names, no session notes, no body fat % or clinical RPE clutter).
- **100% Free Cloud Sync (iPhone ↔ Mac)**: Built-in zero-dependency Vercel Serverless APIs (`/api/sync` & `/api/steps`) backed by **Upstash Redis Free Tier** via Vercel Storage — automatically falls back to `localStorage` if no database is attached yet.
- **Apple Health Step Sync**: Works locally via iOS Shortcut URL (`/?steps=[Steps]`) or **silently in the background** via `/api/steps?key=YOUR_PIN&steps=[Steps]` once Cloud Sync is connected.

## Free Vercel + Cloud DB Setup (2 Minutes, $0)

1. Push this repo to GitHub and import it at [vercel.com/new](https://vercel.com/new) (Framework Preset: `Other`, empty Build Command, Output Directory `.`).
2. In your Vercel project → **Storage** tab → **Create Database** → choose **Upstash Redis (Free)** and connect it to your project (Vercel auto-injects `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`).
3. Go to **Settings → Environment Variables**, add `SYNC_SECRET` = any personal passcode/PIN you pick, and click **Redeploy**.
4. Open the app on your iPhone and Mac → **Sync & Calib** → enter that same PIN → tap **Save & Sync Now**. Everything now auto-syncs across devices for free!
