import { useState } from "react";
import {
  day,
  shift,
  round,
  sum,
  pct,
  rate,
  stats,
  weekdays,
  gymDay,
  macros,
} from "./data";
import {
  ArrowUpRight,
  ArrowRight,
  Dumbbell,
  Activity,
  Flame,
  CalendarDays,
  ScanLine,
  ChartNoAxesCombined,
} from "lucide-react";
const monday = (s) => shift(s, -((new Date(s + "T12:00").getDay() + 6) % 7));
const days = (s, n) => Array.from({ length: n }, (_, i) => shift(s, i));
const last = (list, key) => list.filter((a) => a[key]).at(-1)?.[key];
const peak = (a) => Math.max(0, ...a.map((x) => x.km));
function duration(m) {
  const seconds = Math.round(m * 60);
  return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
}
export function RunningDetails({ runs, date, d, g, runTotal }) {
  const five = runs.filter((x) => x.km === 5),
    monthly = runs.filter((x) => x.s.slice(0, 7) === date.slice(0, 7)),
    km = sum(d.runs, "km"),
    minutes = sum(d.runs, "min");
  return (
    <section>
      <header>
        <Activity />
        <h2>Running performance</h2>
      </header>
      <div className="hyMetrics">
        {[
          ["This month", round(sum(monthly, "km")) + " km"],
          [
            "Fastest 5K",
            five.length ? duration(Math.min(...five.map((x) => x.min))) : "—",
          ],
          ["Today’s time", minutes ? duration(minutes) : "—"],
          ["Average pace", km ? duration(minutes / km) + " /km" : "—"],
          [
            "Average speed",
            minutes ? round((km * 60) / minutes) + " km/h" : "—",
          ],
          [
            "Energy estimate",
            km
              ? Math.round(d.runs.reduce((a, x) => a + x.km * x.weight, 0)) +
                " kcal"
              : "—",
          ],
        ].map(([k, v]) => (
          <div key={k}>
            <small>{k}</small>
            <h2>{v}</h2>
          </div>
        ))}
      </div>
      <p>
        Longest run · {pct(peak(runs), g.Running)}% of {g.Running}K. Fastest 5K
        uses exact 5 km entries only. Times in minutes and seconds.
      </p>
    </section>
  );
}
function athleteHabits(a) {
  const v = stats(a),
    g = a.goals;
  const entries: any[] = [
    ["Gym workout", a.complete],
    [
      "Scheduled run",
      v.Running > 0 && v.Running >= Number(a.plan.run.match(/^\d+/)?.[0] || 0),
    ],
    ...["Protein", "Carbs", "Fibre", "Steps", "Water", "Creatine"].map((k) => [
      k + " · " + g[k] + (k === "Water" ? " L" : k === "Steps" ? "" : " g"),
      v[k] >= g[k],
    ]),
    ["Sleep · 7–9 h", v.Sleep >= 7 && v.Sleep <= 9],
    [
      "Mobility and recovery",
      (a.plan.ex.some((x) => x.recovery) && a.plan.ex.every((x) => x.done)) ||
        a.habits.some(
          (x) => x.name === "Complete mobility and recovery" && x.done,
        ),
    ],
  ];
  return entries.map(([label, ok], i) => ({
    label,
    done: a.hyChecks?.[i] ?? !!ok,
    skip:
      i === 0
        ? !a.plan.ex.some((x) => !x.recovery)
        : i === 1
          ? a.plan.run.toLowerCase() === "rest"
          : false,
  }));
}
function hasNutrition(a) {
  return (
    a.menu.some((x) => x.done) || macros.some((k) => a.intake?.[k] != null)
  );
}
function adherence(a) {
  const v = stats(a);
  return Math.round(
    macros.reduce((n, k) => n + pct(v[k], a.goals[k]), 0) / macros.length,
  );
}
function report(db, keys) {
  const records = keys.map((k) => db.days[k]).filter(Boolean),
    food = records.filter(hasNutrition),
    runs = records.flatMap((x) => x.runs),
    lifts = records.flatMap((a) =>
      a.plan.ex.filter((x) => x.done && x.kg != null),
    );
  return {
    records,
    food,
    runs,
    lifts,
    gym: records.filter(gymDay).length,
    runDays: records.filter((a) => a.runs.length).length,
    km: round(sum(runs, "km")),
    nutrition: food.length
      ? Math.round(food.reduce((n, a) => n + adherence(a), 0) / food.length)
      : null,
    consistency: keys.length
      ? pct(records.filter((x) => x.complete).length, keys.length)
      : null,
  };
}
function Photos({ photos, go }) {
  const [a, A] = useState(""),
    [b, B] = useState("");
  return (
    <section>
      <header>
        <ScanLine />
        <h2>Before & after</h2>
        <button type="button" onClick={() => go(2)}>
          Add photo <ArrowUpRight />
        </button>
      </header>
      {photos.length < 2 && (
        <p>Add photos on two dates in Measurements to compare them.</p>
      )}
      <div className="grid grid-cols-2 gap-3">
        {photos.length > 0 &&
          [
            [a, A],
            [b, B],
          ].map(([value, set]: any, i) => {
            const pic =
              photos.find((x) => x.key === value) || photos.at(i ? -1 : 0);
            return (
              <div key={i} className="min-w-0">
                <label>
                  {i ? "After" : "Before"}
                  <select
                    className="block my-2"
                    value={pic.key}
                    onChange={(e) => set(e.target.value)}
                  >
                    {photos.map((x) => (
                      <option key={x.key}>{x.key}</option>
                    ))}
                  </select>
                </label>
                <img
                  src={pic.src}
                  className="w-full aspect-[3/4] object-contain bg-black rounded-xl"
                  alt={pic.key}
                />
              </div>
            );
          })}
      </div>
    </section>
  );
}
export default function Hybrid({
  only,
  db,
  d,
  date,
  v,
  g,
  plan,
  go,
  T,
  edit,
  update,
  history,
  lifts,
  runs,
  weight,
  streak,
  calendar,
  Ring,
  Bar,
  log,
}) {
  const [metric, K] = useState("Running"),
    [index, I] = useState<number | null>(null);
  const week = monday(date),
    weekKeys = days(week, 7),
    w = report(
      db,
      weekKeys.filter((x) => x <= date),
    ),
    prev = report(db, days(shift(week, -7), 7)),
    gym = db.gymDays ?? 5,
    run = db.runDays ?? 3,
    weeks = db.weeks || 8;
  const habits = athleteHabits(d),
    score = rate(habits.filter((x) => !x.skip)),
    chain = streak(
      (a) => a && rate(athleteHabits(a).filter((x) => !x.skip)) === 100,
    );
  const photos = history.flatMap(({ s }) =>
    db.days[s].photos.map((src, i) => ({ src, key: s + " #" + (i + 1) })),
  );
  const variables = {
    Running: "km",
    Longest: "km",
    Weight: "kg",
    Waist: "cm",
    Chest: "cm",
    Arms: "cm",
    Consistency: "%",
    Nutrition: "%",
    Volume: "kg",
  };
  const rows = days(db.start, weeks).map((_, i) => {
    const start = shift(db.start, i * 7),
      r = report(
        db,
        days(start, 7).filter((s) => s <= date),
      );
    return {
      start,
      Running: r.runs.length ? r.km : null,
      Longest: peak(r.runs) || null,
      Weight: last(r.records, "weight"),
      Waist: last(r.records, "waist"),
      Chest: last(r.records, "chest"),
      Arms: last(r.records, "arms"),
      Consistency: r.records.length ? r.consistency : null,
      Nutrition: r.nutrition,
      Volume: r.lifts.length
        ? round(
            r.lifts.reduce(
              (n, x) =>
                n +
                (x.timed
                  ? 0
                  : x.kg * (x.actualSets ?? x.sets) * (x.actualReps ?? x.reps)),
              0,
            ),
          )
        : null,
    };
  });
  const selected = Math.min(
      index ?? Math.max(0, rows.filter((r) => r.start <= date).length - 1),
      weeks - 1,
    ),
    max = Math.max(1, ...rows.map((x) => x[metric] || 0));
  const low = d.recovery === "Fatigued" || (v.Sleep > 0 && v.Sleep < 7),
    ready = d.recovery === "Fresh" && v.Sleep >= 7;
  const advice: string[] = [];
  if (low)
    advice.push(
      "Prioritize rest today. Keep the next session easy and defer increases until you feel recovered.",
    );
  else if (!ready)
    advice.push(
      "Keep training steady. Log sleep and how you feel before considering more volume.",
    );
  const eligible = Array.from(new Set<string>(lifts.map((x) => x.name))).filter(
    (n) => {
      const pair = lifts.filter((x) => x.name === n).slice(-2);
      return (
        pair.length === 2 &&
        pair[1].s >= shift(date, -7) &&
        pair[0].kg === pair[1].kg &&
        pair.every(
          (x) =>
            !x.timed &&
            x.actualSets >= x.sets &&
            x.actualReps >= (x.upper || x.reps),
        )
      );
    },
  );
  if (ready && eligible.length)
    advice.push(
      eligible[0] +
        ": you hit the top of your range twice at the same load. If form stayed controlled, consider the smallest available weight increase next session.",
    );
  const prior = report(db, days(shift(week, -14), 7));
  if (
    ready &&
    run > 0 &&
    prev.runDays >= run &&
    prev.km > 0 &&
    prior.km > 0 &&
    prev.km <= prior.km * 1.05 &&
    prev.km >= prior.km * 0.95 &&
    !eligible.length &&
    w.km <= prev.km
  )
    advice.push(
      "Your last two weeks were steady at " +
        prior.km +
        " and " +
        prev.km +
        " km. If comfortable, try up to " +
        round(prev.km + Math.min(0.5, prev.km * 0.03)) +
        " km this week, adding only easy distance.",
    );
  else if (prev.km)
    advice.push(
      "Last week you ran " +
        prev.km +
        " km. Keep the distance steady this week.",
    );
  else
    advice.push(
      "Log complete weeks of running to establish a mileage baseline.",
    );
  const missing = macros.filter((k) => v[k] < g[k]);
  if (hasNutrition(d))
    advice.push(
      missing.length
        ? "Below target so far: " +
            missing
              .map(
                (k) =>
                  k +
                  " " +
                  round(g[k] - v[k]) +
                  (k === "Calories" ? " kcal" : " g") +
                  " remaining",
              )
              .join(", ") +
            "."
        : "All five nutrition targets reached.",
    );
  else
    advice.push(
      "Confirm meals in Nutrition to check your intake against your goals.",
    );
  return (
    <>
      {!only && (
        <>
          <section className="todayTraining">
            <header>
              <h2>{plan.name}</h2>
              <button type="button" onClick={() => go(3)}>
                View workout <ArrowRight />
              </button>
            </header>
            <p>
              {plan.run} · {rate(plan.ex)}% complete
            </p>
            <Bar value={rate(plan.ex)} />
          </section>
          <div className="row flex-wrap">
            <b>
              {db.name} · {db.age} years · {db.height} cm · {weight} kg
            </b>
            <small>{db.aim}</small>
            <button type="button" className="ml-auto" onClick={() => go(9)}>
              Edit profile & goals <ArrowUpRight />
            </button>
          </div>
          <div className="stats">
            {[
              [Dumbbell, "Gym days", w.gym, gym, 3],
              [Activity, "Run days", w.runDays, run, 6],
              [ChartNoAxesCombined, "Longest run", peak(runs), g.Running, 6],
              [Flame, "Discipline", v.Discipline, 100, 8],
            ].map(([Icon, name, n, t, page]: any, i) => (
              <section key={name}>
                <header>
                  <Icon />
                  <h3>{name}</h3>
                  <button
                    type="button"
                    aria-label={"Open " + name}
                    onClick={() => go(page)}
                  >
                    <ArrowUpRight />
                  </button>
                </header>
                <div className="value">
                  {n}{" "}
                  <small>
                    / {t}
                    {i === 2 ? " km" : i === 3 ? "%" : ""}
                  </small>
                </div>
                <Bar value={pct(n, t)} />
              </section>
            ))}
          </div>
          <div className="columns2">
            <section>
              <header>
                <CalendarDays />
                <h2>Weekly split</h2>
                <button type="button" onClick={() => go(3)}>
                  Edit plan <ArrowUpRight />
                </button>
              </header>
              {weekKeys.map((s, i) => {
                const a = day(db, s);
                return (
                  <button
                    type="button"
                    key={s}
                    className={
                      "item w-full text-left " + (s === date ? "selected" : "")
                    }
                    onClick={() => {
                      T(s);
                      go(3);
                    }}
                  >
                    <small>{weekdays[(i + 1) % 7].slice(0, 3)}</small>
                    <span className="grow">
                      {a.plan.name}
                      <small className="block">{a.plan.run}</small>
                    </span>
                    {rate(a.plan.ex)}% <ArrowRight />
                  </button>
                );
              })}
            </section>
            <div className="stack">
              <section>
                <header>
                  <Activity />
                  <h2>Recovery check-in</h2>
                  <button type="button" onClick={() => log("Sleep")}>
                    {v.Sleep || "—"} h sleep
                  </button>
                </header>
                {["Fresh", "Steady", "Fatigued"].map((k) => (
                  <button
                    type="button"
                    key={k}
                    className={d.recovery === k ? "primary" : ""}
                    onClick={() => update({ recovery: k })}
                  >
                    {k}
                  </button>
                ))}
                {advice.map((x) => (
                  <p key={x}>{x}</p>
                ))}
                <button type="button" onClick={() => go(4)}>
                  Nutrition <ArrowRight />
                </button>
                <button type="button" onClick={() => go(6)}>
                  Running <ArrowRight />
                </button>
              </section>
              <section>
                <header>
                  <h2>Weekly report</h2>
                  <button type="button" onClick={() => T(shift(date, -7))}>
                    Previous week
                  </button>
                </header>
                <small>
                  {week} – {date}
                </small>
                <p>
                  {w.gym} gym days · {w.runDays} run days · {w.km} km
                </p>
                <p>
                  {w.consistency}% of elapsed days marked complete ·{" "}
                  {w.nutrition == null
                    ? "No meals logged"
                    : w.nutrition +
                      "% nutrition adherence on " +
                      w.food.length +
                      " logged days"}
                </p>
                {[...new Set<string>(w.lifts.map((x) => x.name))].map(
                  (name) => {
                    const before = lifts
                        .filter((x) => x.name === name && x.s < week)
                        .at(-1),
                      now = w.lifts.filter((x) => x.name === name).at(-1);
                    return (
                      <p key={name}>
                        {name} · {now.kg} kg{" "}
                        {before
                          ? "(Δ " + round(now.kg - before.kg) + " kg)"
                          : "· baseline"}
                      </p>
                    );
                  },
                )}
              </section>
            </div>
          </div>
        </>
      )}
      {only && (
        <>
          <Photos photos={photos} go={go} />
          <section>
            <header>
              <ChartNoAxesCombined />
              <h2>{weeks}-week transformation</h2>
              <select
                aria-label="Transformation metric"
                value={metric}
                onChange={(e) => K(e.target.value)}
              >
                {Object.keys(variables).map((k) => (
                  <option key={k}>{k}</option>
                ))}
              </select>
            </header>
            <p>
              Week {selected + 1} · {rows[selected].start} ·{" "}
              {rows[selected][metric] != null
                ? rows[selected][metric] + " " + variables[metric]
                : "No entry"}
            </p>
            <div className="plot">
              {rows.map((x, i) => (
                <button
                  type="button"
                  key={i}
                  aria-label={"Week " + (i + 1)}
                  className={selected === i ? "active" : ""}
                  onClick={() => I(i)}
                  onFocus={() => I(i)}
                >
                  <i
                    style={{
                      height: Math.max(1, ((x[metric] || 0) * 100) / max) + "%",
                    }}
                  />
                </button>
              ))}
            </div>
            <div className="row justify-between">
              <small>Week 1</small>
              <small>Week {weeks}</small>
            </div>
            <button type="button" onClick={() => go(2)}>
              Measurements & records <ArrowRight />
            </button>
          </section>
        </>
      )}
      {!only && (
        <div className="columns2">
          <section>
            <header>
              <h2>Athlete habits · {score}%</h2>
              <small>{chain} day streak</small>
            </header>
            <Bar value={score} />
            <p>Based on logs. Tap to confirm or correct today’s checklist.</p>
            {habits.map((h, i) => (
              <label htmlFor={"athlete-" + i} className="item" key={i}>
                {!h.skip && (
                  <input
                    id={"athlete-" + i}
                    type="checkbox"
                    checked={h.done}
                    onChange={() =>
                      update({ hyChecks: { ...d.hyChecks, [i]: !h.done } })
                    }
                  />
                )}
                {h.label}
                {h.skip && <small>Rest</small>}
              </label>
            ))}
            <button type="button" onClick={() => update({ hyChecks: {} })}>
              Use logged values
            </button>
          </section>
          <div className="stack">
            {calendar("Workout completion", (a) => (a ? rate(a.plan.ex) : 0))}
            <button type="button" onClick={() => go(12)}>
              Transformation & photos <ArrowRight />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
