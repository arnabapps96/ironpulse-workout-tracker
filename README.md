# IRONPULSE — Workout, Weight & Stepwise Calorie Telemetry

A zero-build, dark cyber-athletic web app to track daily gym & cardio workouts, tag **Trainer Enabled** vs **Self** sessions, log body weight trends, visualize weekly & monthly performance, and calculate **stepwise calories burnt** per set and per rep based on your personal metabolic calibration.

## Key Features

- **Trainer Enabled vs Self Tagging**: Tag every session as `Trainer` or `Self` with dedicated performance comparisons and calendar indicators.
- **Complete Gym & Cardio Catalog**: 60+ built-in exercises across Chest, Back, Legs, Shoulders, Arms, Core, Full Body, and 12 Cardio modalities — plus custom exercise creation.
- **Stepwise Calorie Calibration Engine**:
  - Calibrated to your body weight, height, age, biological sex (Mifflin-St Jeor BMR), rep tempo, optional trainer intensity boost, and a **Smart Watch Calibration Wizard**.
  - Calculates calories **per individual set and rep** (Active Time-Under-Tension MET burn + Mechanical Work lift energy + Inter-set Recovery + EPOC Afterburn).
- **Interactive Calendar View**: Monthly workout grid with Trainer/Self badges, calorie heat glow, filters, and a day-by-day drilldown drawer.
- **Weekly & Monthly Visual Analytics**:
  - Kinetic Triple Progress Rings (Calories, Active Days, Sets)
  - Front & Back Anatomical Muscle Heatmap SVG
  - 7-Axis Muscle Balance Radar Chart
  - Daily Stacked Calorie Breakdown (Strength vs Cardio vs EPOC)
  - Trainer vs Self Head-to-Head Telemetry
  - Streak Tracker, Consistency Matrix & Personal Records (PRs)
- **Weight Tracking**: Log weigh-ins (kg/lbs), body fat %, target weight, BMI, 7-day rolling average trend chart, and automatic sync to your calorie calibration profile.
- **Local-First + Portable**: Persists automatically in browser `localStorage` with one-click JSON Backup Export / Import.

## Run Locally

No build step or dependencies required:

```bash
python3 -m http.server 3000
```

Then open `http://localhost:3000`.

## Push to Git & Deploy on Vercel

1. **Create a repository on GitHub** (e.g., `ironpulse-workout-tracker`) and push this repo:
   ```bash
   git remote add origin https://github.com/<your-username>/ironpulse-workout-tracker.git
   git branch -M main
   git push -u origin main
   ```
2. **Deploy on Vercel** (zero configuration):
   - Go to [vercel.com/new](https://vercel.com/new) and import your GitHub repository.
   - Leave **Framework Preset** as `Other` and **Build Command** empty (Output Directory `.`).
   - Click **Deploy** — your live web app will be online in seconds!
   - Or deploy directly via CLI:
     ```bash
     npx vercel --prod
     ```
