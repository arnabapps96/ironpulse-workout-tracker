# IRONPULSE — Workout, Steps & Stepwise Calorie Tracker

A fast, zero-build web app (PWA-ready for iPhone Home Screen) to log gym & cardio workouts in seconds, tag **Trainer** vs **Self** days, track body weight & daily steps, sync **Apple Health** steps via iOS Shortcuts, and calculate **stepwise calories burnt** per set and per rep calibrated to your **Apple Watch / Pebble Core 2 Duo**.

## Highlights

- **Zero Dummy Data — Ready for Day 1**: Clean slate on first launch with 3-second daily check-ins for Steps, Weight, and 1-tap workouts.
- **Built for Fast Daily Adoption**:
  - 1-Tap Quick Split Templates (**Push**, **Pull**, **Legs**, **Upper**, **Full Body**, **Cardio + Core**) + **Repeat Last Session**.
  - Remembers your previous sets, reps & weights automatically.
  - Thumb-friendly `−` / `+` steppers on every set and 1-tap cardio duration chips (`10m / 15m / 20m / 30m / 45m`).
  - No fluff: no coach name fields, no session notes, no clinical RPE/tempo/body-fat clutter.
- **Stepwise Calorie Engine**: Calibrated per set & per rep to your weight, height, age, optional Trainer boost, and a 1-tap **Apple Watch / Pebble Auto-Calibrator**.
- **Apple Health Step Sync (iOS Shortcuts Bridge)**: Install to iPhone Home Screen, then connect a 3-action Apple Shortcut to push daily Apple Health steps (`/?steps=[Steps]&source=apple_health`) directly into IRONPULSE.
- **Calendar + Weekly & Monthly Visuals**: Kinetic Status Rings, Front/Back Anatomical Muscle Heatmap, Muscle Balance Radar, Daily Stacked Calories, Daily Steps Chart, Trainer vs Self Arena, 12-Week Consistency Matrix, and Best Lifts Board.

## Run Locally

```bash
python3 -m http.server 3000
```

## Push to Git & Deploy on Vercel

```bash
git remote add origin https://github.com/<your-username>/ironpulse-workout-tracker.git
git push -u origin main
```

Import the repository at [vercel.com/new](https://vercel.com/new) (Framework Preset: `Other`, empty Build Command, Output Directory `.`) and click **Deploy**.
