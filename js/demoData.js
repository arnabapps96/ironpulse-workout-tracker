/**
 * Generates realistic 6-week demo workout & weight data anchored to today's date,
 * showcasing both Trainer Enabled and Self workouts, all gym & cardio categories,
 * progressive overload, and gradual weight trend so every visual lights up immediately.
 */

function dateOffsetStr(daysAgo) {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - daysAgo);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function generateDemoData() {
  const workouts = [
    // Today / Yesterday - Push + Incline Walk (Trainer)
    {
      id: 'demo_w1',
      date: dateOffsetStr(0),
      title: 'Upper Push Power + Finish',
      mode: 'trainer',
      trainerName: 'Coach Vikram',
      rpe: 8,
      durationMin: 68,
      notes: 'Hit new bench top set cleanly. Coach tightened rest to 75s on incline.',
      gymExercises: [
        {
          exerciseId: 'bench_press',
          sets: [
            { reps: 12, weightKg: 60 },
            { reps: 10, weightKg: 70 },
            { reps: 8, weightKg: 77.5 },
            { reps: 6, weightKg: 82.5 },
          ],
        },
        {
          exerciseId: 'incline_db_press',
          sets: [
            { reps: 12, weightKg: 44 },
            { reps: 10, weightKg: 48 },
            { reps: 10, weightKg: 48 },
          ],
        },
        {
          exerciseId: 'lateral_raises',
          sets: [
            { reps: 15, weightKg: 16 },
            { reps: 15, weightKg: 16 },
            { reps: 14, weightKg: 18 },
          ],
        },
        {
          exerciseId: 'tricep_pushdown',
          sets: [
            { reps: 14, weightKg: 30 },
            { reps: 12, weightKg: 32.5 },
            { reps: 12, weightKg: 32.5 },
          ],
        },
      ],
      cardioExercises: [
        { cardioId: 'incline_walk', durationMin: 18, intensity: 'moderate', distance: 1.7 },
      ],
    },

    // 2 days ago - Leg Day + Stair Climber (Trainer)
    {
      id: 'demo_w2',
      date: dateOffsetStr(2),
      title: 'Lower Body Strength & Glutes',
      mode: 'trainer',
      trainerName: 'Coach Vikram',
      rpe: 9,
      durationMin: 72,
      notes: 'Deep pause squats felt explosive. Hamstrings torched after RDLs.',
      gymExercises: [
        {
          exerciseId: 'barbell_squat',
          sets: [
            { reps: 10, weightKg: 75 },
            { reps: 8, weightKg: 90 },
            { reps: 8, weightKg: 95 },
            { reps: 6, weightKg: 102.5 },
          ],
        },
        {
          exerciseId: 'romanian_deadlift',
          sets: [
            { reps: 10, weightKg: 70 },
            { reps: 10, weightKg: 75 },
            { reps: 8, weightKg: 80 },
          ],
        },
        {
          exerciseId: 'bulgarian_split_squat',
          sets: [
            { reps: 10, weightKg: 32 },
            { reps: 10, weightKg: 32 },
            { reps: 10, weightKg: 36 },
          ],
        },
        {
          exerciseId: 'calf_raises',
          sets: [
            { reps: 18, weightKg: 65 },
            { reps: 16, weightKg: 70 },
            { reps: 16, weightKg: 70 },
          ],
        },
      ],
      cardioExercises: [
        { cardioId: 'stair_climber', durationMin: 12, intensity: 'vigorous', distance: 42 },
      ],
    },

    // 3 days ago - Cardio + Core (Self)
    {
      id: 'demo_w3',
      date: dateOffsetStr(3),
      title: 'Zone 2 Run + Core Circuit',
      mode: 'self',
      trainerName: '',
      rpe: 7,
      durationMin: 48,
      notes: 'Steady outdoor pace, zero knee pain. Core felt locked in.',
      gymExercises: [
        {
          exerciseId: 'hanging_leg_raises',
          sets: [
            { reps: 14, weightKg: 0 },
            { reps: 14, weightKg: 0 },
            { reps: 12, weightKg: 0 },
          ],
        },
        {
          exerciseId: 'ab_wheel',
          sets: [
            { reps: 12, weightKg: 0 },
            { reps: 12, weightKg: 0 },
            { reps: 10, weightKg: 0 },
          ],
        },
      ],
      cardioExercises: [
        { cardioId: 'treadmill_run', durationMin: 30, intensity: 'moderate', distance: 4.8 },
      ],
    },

    // 5 days ago - Pull Hypertrophy (Self)
    {
      id: 'demo_w4',
      date: dateOffsetStr(5),
      title: 'Back Thickness & Biceps',
      mode: 'self',
      trainerName: '',
      rpe: 8,
      durationMin: 62,
      notes: 'Clean form on barbell rows. Solid pump on hammer curls.',
      gymExercises: [
        {
          exerciseId: 'deadlift',
          sets: [
            { reps: 8, weightKg: 95 },
            { reps: 6, weightKg: 110 },
            { reps: 5, weightKg: 120 },
          ],
        },
        {
          exerciseId: 'pull_ups',
          sets: [
            { reps: 10, weightKg: 0 },
            { reps: 9, weightKg: 0 },
            { reps: 8, weightKg: 0 },
          ],
        },
        {
          exerciseId: 'seated_cable_row',
          sets: [
            { reps: 12, weightKg: 55 },
            { reps: 12, weightKg: 60 },
            { reps: 10, weightKg: 65 },
          ],
        },
        {
          exerciseId: 'hammer_curl',
          sets: [
            { reps: 12, weightKg: 28 },
            { reps: 12, weightKg: 28 },
            { reps: 10, weightKg: 30 },
          ],
        },
      ],
      cardioExercises: [
        { cardioId: 'rowing_erg', durationMin: 12, intensity: 'vigorous', distance: 2.6 },
      ],
    },

    // 7 days ago - Full Body Conditioning (Trainer)
    {
      id: 'demo_w5',
      date: dateOffsetStr(7),
      title: 'Metabolic Full Body + HIIT',
      mode: 'trainer',
      trainerName: 'Coach Vikram',
      rpe: 9,
      durationMin: 58,
      notes: 'High heart rate throughout. Assault bike intervals brutal!',
      gymExercises: [
        {
          exerciseId: 'kb_swings',
          sets: [
            { reps: 20, weightKg: 20 },
            { reps: 20, weightKg: 24 },
            { reps: 20, weightKg: 24 },
          ],
        },
        {
          exerciseId: 'thrusters',
          sets: [
            { reps: 12, weightKg: 35 },
            { reps: 12, weightKg: 40 },
            { reps: 10, weightKg: 40 },
          ],
        },
        {
          exerciseId: 'push_ups',
          sets: [
            { reps: 20, weightKg: 0 },
            { reps: 18, weightKg: 0 },
            { reps: 16, weightKg: 0 },
          ],
        },
      ],
      cardioExercises: [
        { cardioId: 'assault_bike', durationMin: 15, intensity: 'max', distance: 175 },
        { cardioId: 'jump_rope', durationMin: 8, intensity: 'vigorous', distance: 750 },
      ],
    },

    // 9 days ago - Shoulders & Arms (Self)
    {
      id: 'demo_w6',
      date: dateOffsetStr(9),
      title: 'Shoulders & Arms Sculpt',
      mode: 'self',
      trainerName: '',
      rpe: 7,
      durationMin: 55,
      notes: 'Focused on strict OHP lockout and slow eccentrics.',
      gymExercises: [
        {
          exerciseId: 'ohp',
          sets: [
            { reps: 10, weightKg: 40 },
            { reps: 8, weightKg: 45 },
            { reps: 8, weightKg: 47.5 },
            { reps: 6, weightKg: 50 },
          ],
        },
        {
          exerciseId: 'rear_delt_flyes',
          sets: [
            { reps: 15, weightKg: 16 },
            { reps: 15, weightKg: 18 },
            { reps: 15, weightKg: 18 },
          ],
        },
        {
          exerciseId: 'barbell_curl',
          sets: [
            { reps: 12, weightKg: 30 },
            { reps: 10, weightKg: 35 },
            { reps: 10, weightKg: 35 },
          ],
        },
        {
          exerciseId: 'skull_crushers',
          sets: [
            { reps: 12, weightKg: 27.5 },
            { reps: 12, weightKg: 30 },
            { reps: 10, weightKg: 30 },
          ],
        },
      ],
      cardioExercises: [
        { cardioId: 'cycling_spin', durationMin: 18, intensity: 'moderate', distance: 7.5 },
      ],
    },

    // 11 days ago - Legs & Core (Trainer)
    {
      id: 'demo_w7',
      date: dateOffsetStr(11),
      title: 'Quad Dominant Legs',
      mode: 'trainer',
      trainerName: 'Coach Vikram',
      rpe: 8,
      durationMin: 66,
      notes: 'Leg press drop sets pushed hard.',
      gymExercises: [
        {
          exerciseId: 'barbell_squat',
          sets: [
            { reps: 10, weightKg: 75 },
            { reps: 8, weightKg: 87.5 },
            { reps: 8, weightKg: 92.5 },
          ],
        },
        {
          exerciseId: 'leg_press',
          sets: [
            { reps: 14, weightKg: 135 },
            { reps: 12, weightKg: 150 },
            { reps: 12, weightKg: 160 },
          ],
        },
        {
          exerciseId: 'leg_extension',
          sets: [
            { reps: 15, weightKg: 50 },
            { reps: 14, weightKg: 55 },
            { reps: 12, weightKg: 55 },
          ],
        },
        {
          exerciseId: 'cable_crunches',
          sets: [
            { reps: 18, weightKg: 35 },
            { reps: 18, weightKg: 40 },
            { reps: 16, weightKg: 40 },
          ],
        },
      ],
      cardioExercises: [
        { cardioId: 'incline_walk', durationMin: 15, intensity: 'moderate', distance: 1.4 },
      ],
    },

    // 13 days ago - Chest & Cardio (Self)
    {
      id: 'demo_w8',
      date: dateOffsetStr(13),
      title: 'Chest Volume + Spin',
      mode: 'self',
      trainerName: '',
      rpe: 7,
      durationMin: 60,
      notes: 'Smooth mind-muscle connection on cable crossovers.',
      gymExercises: [
        {
          exerciseId: 'bench_press',
          sets: [
            { reps: 12, weightKg: 60 },
            { reps: 10, weightKg: 67.5 },
            { reps: 8, weightKg: 75 },
          ],
        },
        {
          exerciseId: 'cable_crossover',
          sets: [
            { reps: 15, weightKg: 25 },
            { reps: 15, weightKg: 27.5 },
            { reps: 14, weightKg: 27.5 },
          ],
        },
        {
          exerciseId: 'chest_dips',
          sets: [
            { reps: 12, weightKg: 0 },
            { reps: 11, weightKg: 0 },
            { reps: 10, weightKg: 0 },
          ],
        },
      ],
      cardioExercises: [
        { cardioId: 'cycling_spin', durationMin: 25, intensity: 'vigorous', distance: 10.5 },
      ],
    },

    // 16 days ago - Back & HIIT (Trainer)
    {
      id: 'demo_w9',
      date: dateOffsetStr(16),
      title: 'Pull Power + Rowing Intervals',
      mode: 'trainer',
      trainerName: 'Coach Vikram',
      rpe: 8,
      durationMin: 65,
      notes: 'Strong lat activation on pulldowns.',
      gymExercises: [
        {
          exerciseId: 'barbell_row',
          sets: [
            { reps: 10, weightKg: 60 },
            { reps: 10, weightKg: 65 },
            { reps: 8, weightKg: 70 },
          ],
        },
        {
          exerciseId: 'lat_pulldown',
          sets: [
            { reps: 12, weightKg: 55 },
            { reps: 12, weightKg: 60 },
            { reps: 10, weightKg: 62.5 },
          ],
        },
        {
          exerciseId: 'face_pulls',
          sets: [
            { reps: 16, weightKg: 22.5 },
            { reps: 16, weightKg: 25 },
            { reps: 15, weightKg: 25 },
          ],
        },
      ],
      cardioExercises: [
        { cardioId: 'rowing_erg', durationMin: 18, intensity: 'vigorous', distance: 3.8 },
      ],
    },

    // 19 days ago - Endurance Run (Self)
    {
      id: 'demo_w10',
      date: dateOffsetStr(19),
      title: '5K Tempo Run & Mobility',
      mode: 'self',
      trainerName: '',
      rpe: 8,
      durationMin: 42,
      notes: 'Negative split on final 2km!',
      gymExercises: [
        {
          exerciseId: 'plank_reps',
          sets: [
            { reps: 12, weightKg: 0 },
            { reps: 12, weightKg: 0 },
            { reps: 12, weightKg: 0 },
          ],
        },
      ],
      cardioExercises: [
        { cardioId: 'treadmill_run', durationMin: 29, intensity: 'vigorous', distance: 5.1 },
      ],
    },

    // 22 days ago - Full Body Strength (Trainer)
    {
      id: 'demo_w11',
      date: dateOffsetStr(22),
      title: 'Compound Baseline Assessment',
      mode: 'trainer',
      trainerName: 'Coach Vikram',
      rpe: 8,
      durationMin: 70,
      notes: 'Tested squat, bench, and deadlift working weights.',
      gymExercises: [
        {
          exerciseId: 'barbell_squat',
          sets: [
            { reps: 10, weightKg: 70 },
            { reps: 8, weightKg: 82.5 },
            { reps: 8, weightKg: 87.5 },
          ],
        },
        {
          exerciseId: 'bench_press',
          sets: [
            { reps: 10, weightKg: 60 },
            { reps: 8, weightKg: 70 },
            { reps: 8, weightKg: 72.5 },
          ],
        },
        {
          exerciseId: 'single_arm_db_row',
          sets: [
            { reps: 12, weightKg: 26 },
            { reps: 12, weightKg: 28 },
            { reps: 12, weightKg: 28 },
          ],
        },
      ],
      cardioExercises: [
        { cardioId: 'elliptical', durationMin: 15, intensity: 'moderate', distance: 2.1 },
      ],
    },

    // 25 days ago - Boxing & Core (Self)
    {
      id: 'demo_w12',
      date: dateOffsetStr(25),
      title: 'Heavy Bag Conditioning',
      mode: 'self',
      trainerName: '',
      rpe: 8,
      durationMin: 45,
      notes: '6x3min rounds on the bag + Russian twists.',
      gymExercises: [
        {
          exerciseId: 'russian_twists',
          sets: [
            { reps: 24, weightKg: 10 },
            { reps: 24, weightKg: 12 },
            { reps: 24, weightKg: 12 },
          ],
        },
        {
          exerciseId: 'mountain_climbers',
          sets: [
            { reps: 30, weightKg: 0 },
            { reps: 30, weightKg: 0 },
            { reps: 30, weightKg: 0 },
          ],
        },
      ],
      cardioExercises: [
        { cardioId: 'boxing_bag', durationMin: 24, intensity: 'vigorous', distance: 6 },
      ],
    },
  ];

  // Realistic gradual body recomposition weight entries over past 35 days
  const weights = [
    { id: 'demo_wt1', date: dateOffsetStr(34), weightKg: 79.4, bodyFatPct: 19.6, note: 'Starting baseline' },
    { id: 'demo_wt2', date: dateOffsetStr(29), weightKg: 78.9, bodyFatPct: 19.3, note: 'Morning fasted' },
    { id: 'demo_wt3', date: dateOffsetStr(24), weightKg: 78.5, bodyFatPct: 19.0, note: 'Consistent cardio week' },
    { id: 'demo_wt4', date: dateOffsetStr(19), weightKg: 78.1, bodyFatPct: 18.8, note: 'Post-run weigh-in' },
    { id: 'demo_wt5', date: dateOffsetStr(14), weightKg: 77.6, bodyFatPct: 18.5, note: 'Energy feeling great' },
    { id: 'demo_wt6', date: dateOffsetStr(10), weightKg: 77.3, bodyFatPct: 18.2, note: 'Morning fasted' },
    { id: 'demo_wt7', date: dateOffsetStr(6), weightKg: 76.8, bodyFatPct: 17.9, note: 'Dropped 0.5kg this week' },
    { id: 'demo_wt8', date: dateOffsetStr(3), weightKg: 76.5, bodyFatPct: 17.7, note: 'Morning fasted' },
    { id: 'demo_wt9', date: dateOffsetStr(0), weightKg: 76.1, bodyFatPct: 17.5, note: 'New low weight + bench PR!' },
  ];

  return { workouts, weights };
}
