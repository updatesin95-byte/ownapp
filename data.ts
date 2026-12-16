export const habits =
  "Steps|Protein|Carbs|Fibre|Water|Creatine|Fish Oil|Scheduled workout|Scheduled running|Content creation|Productive work|English practice|Sleep"
    .split("|")
    .map((name) => ({ name }));
export const weekdays =
  "Sunday Monday Tuesday Wednesday Thursday Friday Saturday".split(" ");
export const split = [
  ["Complete Rest", "Rest", "Recovery|Light Walking|Weekly Progress Review"],
  [
    "Push",
    "3–5 km Easy Run",
    "Incline Dumbbell Press:Chest:8-12|Flat Bench Press:Chest:8-12|Cable Fly:Chest:12-15:2|Shoulder Press:Shoulders:8-12|Lateral Raises:Shoulders:12-15|Triceps Pushdown:Triceps:10-15",
  ],
  [
    "Pull",
    "Rest",
    "Pull-ups:Lats:6-12|Lat Pulldown:Lats:10-12|Seated Cable Row:Back:10-12|Rear Delt Fly:Rear delts:12-15|Dumbbell Curl:Biceps:10-12|Hammer Curl:Biceps:10-12:2",
  ],
  [
    "Legs + Abs",
    "Rest",
    "Squats:Quads:8-10|Romanian Deadlift:Hamstrings:8-12|Leg Press:Quads:10-12:2|Leg Curl:Hamstrings:10-15|Calf Raises:Calves:15-20|Hanging Leg Raises:Abs:10-15|Cable Crunches:Abs:12-15",
  ],
  [
    "Upper Body",
    "4–6 km Tempo Run including warm-up and cool-down",
    "Incline Bench Press:Chest:8-12|Lat Pulldown:Lats:10-12|Chest Supported Row:Back:10-12|Cable Fly:Chest:12-15:2|Lateral Raises:Shoulders:12-15",
  ],
  [
    "Arms + Abs",
    "Rest",
    "EZ Bar Curl:Biceps:10-12|Incline Dumbbell Curl:Biceps:10-12:2|Hammer Curl:Biceps:12:2|Triceps Pushdown:Triceps:10-12|Overhead Triceps Extension:Triceps:10-12|Lateral Raises:Shoulders:15|Hanging Knee Raises:Abs:15|Cable Crunches:Abs:15|Plank:Core:45",
  ],
  [
    "Active Recovery",
    "6–8 km Long Run",
    "Full Body Stretching|Mobility Exercises|Foam Rolling",
  ],
].map(([name, run, items]) => ({
  name,
  run,
  ex: items.split("|").map((row) => {
    const [name, muscle, r, sets] = row.split(":");
    if (!r) return { name, recovery: true };
    const [lo, hi] = r.split("-").map(Number);
    return {
      name,
      muscle,
      sets: Number(sets || 3),
      reps: lo,
      upper: hi || lo,
      timed: name === "Plank",
    };
  }),
}));
export const gymDay = (a) => a?.complete && a.plan.ex.some((x) => !x.recovery);
export const macros = ["Calories", "Protein", "Carbs", "Fat", "Fibre"];
export const goals = {
  Steps: 12000,
  Calories: 2140,
  Water: 3,
  Sleep: 8,
  Protein: 130,
  Carbs: 270,
  Creatine: 5,
  "Fish Oil": 1,
  Fat: 60,
  Fibre: 30,
  Running: 10,
};
export const foods: any = {
  "Alpino Super Oats (chocolate)": ["g", 451, 25, 56, 16.5, 11],
  "Toned milk": ["ml", 58, 3, 4.8, 3, 0],
  "Large egg": ["each", 72, 6.3, 0.36, 4.8, 0],
  "Chia seeds": ["g", 486, 16.5, 42.1, 30.7, 34.4],
  "Sweet potato (raw)": ["g", 86, 1.57, 20.1, 0.05, 3],
  "French beans (raw)": ["g", 31, 1.83, 6.97, 0.22, 2.7],
  "Rice cake (9 g)": ["each", 35, 0.7, 7.3, 0.3, 0.4],
  "Black coffee": ["ml", 1, 0.12, 0, 0.02, 0],
  Creatine: ["g", 0, 0, 0, 0, 0],
  "White rice (cooked)": ["g", 130, 2.69, 28.17, 0.28, 0.4],
  "Chicken breast (raw)": ["g", 120, 22.5, 0, 2.62, 0],
  "Fish oil (1 g capsule)": ["each", 9, 0, 0, 1, 0],
  Paneer: ["g", 296, 20, 4.5, 22, 0],
  Banana: ["g", 89, 1.09, 22.84, 0.33, 2.6],
  Apple: ["g", 52, 0.26, 13.81, 0.17, 2.4],
  Almonds: ["g", 579, 21.15, 21.55, 49.93, 12.5],
};
export const meals = [
  "Breakfast",
  "Lunch",
  "Pre-workout",
  "Dinner",
  "Supplements",
  "Snacks",
];
export const menu = [100, 250, 2, 10, 150, 100, 4, 4, 200, 5, 200, 200, 1].map(
  (qty, i) => {
    const j = [0, 1, 2, 3, 4, 5, 2, 6, 7, 8, 9, 10, 11][i],
      name = Object.keys(foods)[j];
    return {
      qty,
      name,
      values: foods[name],
      meal: meals[i < 4 ? 0 : i < 7 ? 1 : i < 10 ? 2 : i < 12 ? 3 : 4],
    };
  },
);
export const zone = "Asia/Kolkata";
export const iso = (date?: Date) =>
  !date
    ? new Intl.DateTimeFormat("en-CA", {
        timeZone: zone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(new Date())
    : [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0"),
      ].join("-");
export const shift = (s, n) => {
  const d = new Date(s + "T12:00");
  d.setDate(d.getDate() + n);
  return iso(d);
};
export const initial = {
  name: "Akhil",
  height: 170,
  weight: 65,
  age: 21,
  aim: "Aesthetic physique, visible abs, strength, endurance and 10K running",
  start: iso(),
  goals,
  days: {},
  foods: {},
  templates: {},
};
export const sum = (a, k) => a.reduce((s, x) => s + (+x[k] || 0), 0);
export const pct = (n, t) => (t ? Math.min(100, Math.round((n / t) * 100)) : 0);
export const done = (a) => a.filter((x) => x.done).length;
export const rate = (a) => pct(done(a), a.length);
export const round = (n) => Math.round(n * 100) / 100;
export function rest(a) {
  return /^complete rest$/i.test(a.plan.name);
}
export function scheduled(a) {
  return a.tasks.filter(
    (x) =>
      x.personal ||
      (!(
        rest(a) &&
        /^(gym (or scheduled training|and scheduled running)|recovery)$/i.test(
          x.name,
        )
      ) &&
        !/^rest( day)?$/i.test(x.name)),
  );
}
export function eligible(a, x) {
  return !(
    (x.name === "Scheduled running" && /^rest$/i.test(a.plan.run)) ||
    (x.name === "Scheduled workout" && !a.plan.ex.some((e) => !e.recovery))
  );
}
export function habitValues(a, v) {
  return a.habits.map((x) => {
    const task = {
      "Content creation": "Content creation",
      "Productive work": "Study and productive work",
      "English practice": "English speaking practice",
    }[x.name];
    const ok = Object.hasOwn(a.goals, x.name)
      ? v[x.name] >= a.goals[x.name]
      : task
        ? a.tasks.some((t) => t.name === task && t.done)
        : x.name === "Scheduled workout"
          ? a.complete
          : x.name === "Scheduled running"
            ? v.Running >= Number(a.plan.run.match(/^\d+/)?.[0] || 0.01)
            : false;
    return { ...x, done: x.done ?? !!ok };
  });
}
export function stats(d) {
  const v: any = {
    Steps: d.Steps || 0,
    Water: d.Water || 0,
    Sleep: d.Sleep || 0,
    Running: round(sum(d.runs, "km")),
    Productivity: rate(scheduled(d)),
    Habits: rate(d.habits),
    Gym: d.complete ? 100 : 0,
    Weight: d.weight || 0,
  };
  macros.forEach((k, i) => {
    v[k] = round(
      d.menu.reduce(
        (a, x) =>
          a +
          (x.done
            ? (x.qty * x.values[i + 1]) / (x.values[0] === "each" ? 1 : 100)
            : 0),
        0,
      ),
    );
  });
  v.Creatine = round(
    sum(
      d.menu.filter((x) => x.done && x.name === "Creatine"),
      "qty",
    ),
  );
  v["Fish Oil"] = sum(
    d.menu.filter((x) => x.done && x.name === "Fish oil (1 g capsule)"),
    "qty",
  );
  for (const key of [...macros, "Creatine", "Fish Oil"]) {
    const value = d.intake?.[key];
    if (Number.isFinite(value) && value >= 0) v[key] = value;
  }
  v.Habits = rate(habitValues(d, v).filter((x) => eligible(d, x)));
  v.Waist = d.waist || 0;
  v.Pace = v.Running ? round(sum(d.runs, "min") / v.Running) : 0;
  v.Strength = Math.max(
    0,
    ...d.plan.ex.filter((x) => x.done).map((x) => x.kg || 0),
  );
  const targets = ["Protein", "Steps"].map((key) =>
    Math.min(1, v[key] / d.goals[key]),
  );
  if (!rest(d) && d.plan.ex.some((exercise) => !exercise.recovery)) {
    targets.push(d.complete ? 1 : 0);
  }
  const average =
    targets.reduce((total, value) => total + value, 0) / targets.length;
  v.Discipline = average === 1 ? 100 : Math.min(99, Math.round(average * 100));
  return v;
}
// Earlier versions saved the sample routine alongside real journal entries.
const legacyRoutine = new Set([
  "06:30 Wake up",
  "06:45 Hydration and morning routine",
  "06:45 Morning routine and hydration",
  "07:00 Breakfast",
  "08:00 Get ready and travel to college",
  "08:00 Get ready for college",
  "09:00 College and academic work",
  "13:00 Lunch",
  "15:30 Return from college",
  "16:00 Pre-workout meal",
  "16:30 Gym and scheduled running",
  "16:30 Gym or scheduled training",
  "18:00 Recovery and freshen up",
  "18:00 Recovery",
  "18:30 Content creation and reel editing",
  "18:30 Content creation",
  "19:30 Dinner",
  "19:00 Study and productive work",
  "20:00 Study and skill development",
  "20:30 Dinner",
  "21:00 English speaking practice",
  "21:30 English speaking practice",
  "22:00 Review daily progress",
  "22:30 Sleep",
]);
function preset(x) {
  return (
    !x.personal &&
    x.repeat === "Daily" &&
    x.priority === "Normal" &&
    legacyRoutine.has(x.time + " " + x.name)
  );
}
export function day(db, date) {
  const saved = db.days[date];
  if (saved) {
    const result = { ...saved, goals: { ...goals, ...saved.goals } };
    if (date >= iso() && saved.tasks.some(preset)) {
      result.archivedTasks = [
        ...(saved.archivedTasks || []),
        ...saved.tasks.filter(preset),
      ];
      result.tasks = saved.tasks.filter((t) => !preset(t));
    }
    return result;
  }
  const get = (key, def) =>
    Object.entries<any>(db.templates)
      .filter(([s, t]) => s <= date && t[key])
      .sort(([a], [b]) => b.localeCompare(a))[0]?.[1][key] ?? def;
  const i = new Date(date + "T12:00").getDay();
  return {
    tasks: get("tasks", []).filter((t) => !preset(t)),
    habits: get("habits", habits),
    menu: get("menu", menu),
    plan: get("p" + i, split[i]),
    runs: [],
    photos: [],
    goals: {
      ...goals,
      ...get("goals", goals),
    },
  };
}
