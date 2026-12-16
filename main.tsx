import Progress from "./Progress";
import Mountain from "./Mountain";
import { flushSync } from "react-dom";
import Hybrid, { RunningDetails } from "./Hybrid";
import { split, gymDay, zone, scheduled, habitValues, eligible } from "./data";
import { useState as state, useEffect as effect, useRef } from "react";
import { createRoot } from "react-dom/client";
import { createClient } from "@supabase/supabase-js";
import {
  PanelLeftClose,
  PanelLeftOpen,
  LayoutDashboard,
  CalendarDays,
  Dumbbell,
  ClipboardList,
  Utensils,
  Footprints,
  Activity,
  ListChecks,
  ChartNoAxesCombined,
  Settings,
  Bell,
  ChevronLeft,
  ChevronRight,
  Plus,
  RotateCcw,
  ArrowRight,
  X,
  Pencil,
  Trash2,
  ChevronUp,
  ChevronDown,
  Clock3,
  Sun,
  Timer,
  Clock4,
} from "lucide-react";
import {
  initial,
  goals,
  stats,
  day,
  iso,
  shift,
  round,
  rate,
  done,
  sum,
  pct,
  weekdays,
  foods,
  macros,
  meals,
} from "./data";
import "@fontsource-variable/inter";
import "./style.css";
const env = import.meta.env,
  cloud =
    env.VITE_SUPABASE_URL && env.VITE_SUPABASE_PUBLISHABLE_KEY
      ? createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_PUBLISHABLE_KEY)
      : null;
import { Report } from "./Organize";
const pages = [
  "Dashboard",
  "Daily Tasks",
  "Measurements",
  "Workout",
  "Nutrition",
  "Steps",
  "Running",
  "Habits",
  "Progress",
  "Settings",
  "Exercises",
];
const icons = [
  LayoutDashboard,
  ListChecks,
  Dumbbell,
  ClipboardList,
  Utensils,
  Footprints,
  Activity,
  ListChecks,
  ChartNoAxesCombined,
  Settings,
  Dumbbell,
];
const navigation = [0, 1, 10, 4, 8, 9];
const groups = { 13: 8, 12: 8, 2: 8, 3: 10, 5: 10, 6: 10, 7: 8 };
const units = {
  Waist: "cm",
  Pace: "min/km",
  Strength: "kg",
  Creatine: "g",
  "Fish Oil": "capsules",
  Steps: "steps",
  Water: "L",
  Sleep: "h",
  Calories: "kcal",
  Running: "km",
  Weight: "kg",
  Protein: "g",
  Carbs: "g",
  Fat: "g",
  Fibre: "g",
};
const fmt = (n) => n.toLocaleString("en-US");
const time = (t) =>
  new Date("2000-01-01T" + t).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
const range = (end, n) =>
  Array.from({ length: n }, (_, i) => shift(end, i - n + 1));
const pace = (m, k) => {
  const s = Math.round((m * 60) / k);
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0") + " /km";
};
function IntakeField({ name, total, target, manual, change }) {
  const [draft, setDraft] = state<string | null>(null);
  const whole = name === "Fish Oil";
  const unit = (n) =>
    whole ? (n === 1 ? "capsule" : "capsules") : units[name];
  const remaining = round(Math.max(0, target - total));
  const invalid =
    draft !== null &&
    draft !== "" &&
    (!Number.isFinite(Number(draft)) ||
      Number(draft) < 0 ||
      Number(draft) > 999999 ||
      (whole
        ? !Number.isInteger(Number(draft))
        : round(Number(draft)) !== Number(draft)));
  return (
    <div className="intakeField">
      <div className="intakeLine">
        <label htmlFor={"total-" + name.replaceAll(" ", "-")}>{name}</label>
        <div className="intakeAmount">
          <input
            id={"total-" + name.replaceAll(" ", "-")}
            aria-label={name + " daily total"}
            type="number"
            inputMode={whole ? "numeric" : "decimal"}
            min="0"
            max="999999"
            step={whole ? 1 : 0.01}
            value={draft ?? String(total)}
            aria-invalid={invalid}
            onFocus={(e) => e.currentTarget.select()}
            onChange={(e) => {
              const el = e.currentTarget;
              setDraft(el.value);
              if (
                el.validity.valid &&
                el.value !== "" &&
                el.valueAsNumber !== total
              )
                change(el.valueAsNumber);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") e.currentTarget.blur();
            }}
            onBlur={() => setDraft(null)}
          />
          <span>
            / {fmt(target)} {unit(target)}
          </span>
        </div>
      </div>
      <Bar value={pct(total, target)} />
      <div className="intakeFoot">
        {invalid ? (
          <small role="alert">
            Enter a positive {whole ? "whole " : ""}number or zero.
          </small>
        ) : (
          <small>
            {total > target
              ? round(total - target) +
                " " +
                unit(round(total - target)) +
                " over"
              : remaining + " " + unit(remaining) + " left"}
          </small>
        )}
        {manual && (
          <button
            type="button"
            title={"Use meal total for " + name}
            onClick={() => change(null)}
          >
            <RotateCcw />
            Use meals
          </button>
        )}
      </div>
    </div>
  );
}
function Bar({ value }) {
  return (
    <div className="bar">
      <i style={{ width: value + "%" }} />
    </div>
  );
}
function Ring({ value, label }) {
  return (
    <div
      className="scoreDial"
      onPointerMove={(event) => {
        if (
          event.pointerType !== "mouse" ||
          matchMedia("(prefers-reduced-motion: reduce)").matches
        )
          return;
        const el = event.currentTarget,
          box = el.getBoundingClientRect();
        el.style.setProperty(
          "--tilt-x",
          (0.5 - (event.clientY - box.top) / box.height) * 12 + "deg",
        );
        el.style.setProperty(
          "--tilt-y",
          ((event.clientX - box.left) / box.width - 0.5) * 12 + "deg",
        );
      }}
      onPointerLeave={(event) => {
        event.currentTarget.style.removeProperty("--tilt-x");
        event.currentTarget.style.removeProperty("--tilt-y");
      }}
    >
      <svg aria-hidden="true" viewBox="0 0 140 140">
        <circle
          cx="70"
          cy="70"
          r="67"
          fill="none"
          stroke="var(--muted)"
          opacity=".5"
          strokeWidth="4"
          strokeDasharray="1 5.015"
        />
        <circle
          cx="70"
          cy="70"
          r="57"
          fill="none"
          stroke="var(--track)"
          strokeWidth="9"
        />
        <circle
          cx="70"
          cy="70"
          r="57"
          fill="none"
          stroke="var(--green)"
          strokeLinecap={value ? "round" : "butt"}
          strokeWidth="9"
          pathLength="100"
          strokeDasharray={value + " 100"}
          transform="rotate(-90 70 70)"
        />
      </svg>
      <div>
        <strong>{value}%</strong>
        <small>{label}</small>
      </div>
    </div>
  );
}
function Account({ user, recovery, close }) {
  const [mode, M] = state(recovery ? "Reset password" : "Sign in"),
    [msg, S] = state("");
  if (!cloud)
    return (
      <p>
        Local mode saves to this browser only. Configure Supabase using
        README.md to enable accounts and recovery.
      </p>
    );
  if (user && !recovery)
    return (
      <button
        type="button"
        onClick={() =>
          cloud!.auth
            .signOut()
            .then(({ error }) => (error ? alert(error.message) : close()))
        }
      >
        Sign out · {user.email}
      </button>
    );
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const { email, password }: any = Object.fromEntries(
          new FormData(e.currentTarget),
        );
        S("Please wait…");
        try {
          const a = cloud!.auth,
            r = await (recovery
              ? a.updateUser({ password })
              : mode === "Register"
                ? a.signUp({ email, password })
                : mode === "Recover"
                  ? a.resetPasswordForEmail(email, {
                      redirectTo: new URL(import.meta.env.BASE_URL,location.origin).href,
                    })
                  : a.signInWithPassword({ email, password }));
          if (r.error) S(r.error.message);
          else if (mode === "Recover" || mode === "Register")
            S("Check your email to continue.");
          else close();
        } catch (err) {
          S(String(err));
        }
      }}
    >
      <h3>{mode}</h3>
      {!recovery && (
        <input required type="email" name="email" placeholder="Email" />
      )}
      {mode !== "Recover" && (
        <input
          required
          type="password"
          minLength={8}
          name="password"
          placeholder="Password · 8+ characters"
        />
      )}
      <button type="submit" className="primary">
        {mode}
      </button>
      {!recovery &&
        ["Sign in", "Register", "Recover"]
          .filter((x) => x !== mode)
          .map((x) => (
            <button
              key={x}
              type="button"
              onClick={() => {
                M(x);
                S("");
              }}
            >
              {x}
            </button>
          ))}
      <p>{msg}</p>
    </form>
  );
}
function Root() {
  const [user, U] = state<any>(null),
    [ready, R] = state(!cloud),
    [recovery, H] = state(false);
  effect(() => {
    cloud?.auth.onAuthStateChange((event, s) => {
      U(s?.user);
      R(true);
      if (event === "PASSWORD_RECOVERY") H(true);
    });
  }, []);
  return ready ? (
    <App
      key={user?.id || "guest"}
      user={user}
      recovery={recovery}
      reset={() => H(false)}
    />
  ) : (
    <>Loading account…</>
  );
}
function App({ user, recovery, reset }) {
  const [db, D] = state<any>(null),
    [status, S] = state(""),
    [page, P] = state(0),
    [modal, M] = state<any>(null),
    [clock, C] = state(new Date()),
    [date, T] = state(iso()),
    [period, F] = state(7),
    [metric, K] = state("Discipline"),
    [end, E] = state(0),
    [query, Q] = state(""),
    [focus, A] = state(""),
    [notice, N] = state("");
  const [collapsed, collapse] = state(
      localStorage.getItem("akhilSide") === "1",
    ),
    [filter, filterBy] = state("All"),
    [span, setSpan] = state("7"),
    [from, setFrom] = state(shift(iso(), -6)),
    [until, setUntil] = state(iso());
  const revision = useRef(0),
    queue = useRef(Promise.resolve()),
    dirty = useRef(false);
  effect(() => {
    (async () => {
      try {
        if (user) {
          const { data, error } = await cloud!
            .from("journals")
            .select("*")
            .eq("id", user.id)
            .maybeSingle();
          if (error) throw error;
          revision.current = data?.revision || 0;
          D(data?.body || initial);
        } else
          D(JSON.parse(localStorage.getItem("akhil1") || "null") || initial);
      } catch (e: any) {
        S(e.message);
      }
    })();
    const id = setInterval(() => C(new Date()), 1000);
    const guard = (e) => {
      if (dirty.current) {
        e.preventDefault();
        e.returnValue = true;
      }
    };
    window.addEventListener("beforeunload", guard);
    return () => {
      clearInterval(id);
      window.removeEventListener("beforeunload", guard);
    };
  }, []);
  function save(next) {
    latest.current = next;
    D(next);
    if (!user) {
      try {
        localStorage.setItem("akhil1", JSON.stringify(next));
        dirty.current = false;
        S("");
      } catch {
        dirty.current = true;
        S("Browser storage full. Export your data or remove photos.");
      }
      return;
    }
    dirty.current = true;
    S("Saving…");
    queue.current = queue.current
      .then(async () => {
        const r = revision.current,
          payload = { id: user.id, revision: r + 1, body: next },
          table = cloud!.from("journals");
        const { error } = await (
          r
            ? table.update(payload).eq("id", user.id).eq("revision", r)
            : table.insert(payload)
        )
          .select()
          .single();
        if (error) throw error;
        revision.current++;
        if (next === latest.current) {
          dirty.current = false;
          S("");
        }
      })
      .catch((e) => S("Unsaved. Export before reloading. " + e.message));
  }
  const latest = useRef(db);
  const today = iso(),
    ist = clock.toLocaleTimeString("en-GB", { timeZone: zone, hour12: false });
  effect(() => {
    if (!db?.notify) return;
    const t = ist.slice(0, 5);
    const names = scheduled(day(db, today))
      .filter((x) => !x.done && x.time === t)
      .map((x) => x.name)
      .join(", ");
    if (names) {
      N(names);
      if ("Notification" in window && Notification.permission === "granted")
        try {
          new Notification(names);
        } catch {}
    }
  }, [ist.slice(0, 5), db?.notify]);
  effect(() => {
    if (end && Date.now() >= end) {
      E(0);
      N("Rest complete");
    }
  }, [clock, end]);
  const priorToday = useRef(today);
  effect(() => {
    if (date === priorToday.current && today !== priorToday.current) {
      T(today);
      M(null);
    }
    priorToday.current = today;
  }, [today]);
  effect(() => {
    const f = (e) => {
      if (e.key === "Escape") {
        M(null);
      }
    };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, []);
  if (!db)
    return (
      <div className="p-10 text-white">
        {status || "Loading journal…"}{" "}
        {status && (
          <button type="button" onClick={() => location.reload()}>
            Retry
          </button>
        )}
      </div>
    );
  const d = day(db, date),
    v = stats(d),
    g = d.goals,
    plan = d.plan,
    todo = scheduled(d),
    dailyHabits = habitValues(d, v),
    group = groups[page] ?? page,
    finish = span === "custom" ? until : span === "1" ? today : date,
    begin = span === "custom" ? from : shift(finish, 1 - Number(span)),
    validRange = !!begin && !!finish && begin <= finish,
    dt = new Date(date + "T12:00"),
    dow = dt.getDay(),
    past = Object.keys(db.days)
      .filter((x) => x <= date)
      .sort(),
    history = past.map((s) => ({ s, ...stats(db.days[s]) })),
    lookup = Object.fromEntries(
      (page === 13
        ? Object.keys(db.days).map((s) => ({ s, ...stats(db.days[s]) }))
        : history
      ).map((h) => [h.s, h]),
    ),
    catalog = { ...foods, ...db.foods };
  function update(values, template: any = {}) {
    save({
      ...db,
      days: { ...db.days, [date]: { ...d, ...values } },
      templates: {
        ...db.templates,
        [date]: { ...db.templates[date], ...(date >= today ? template : {}) },
      },
    });
  }
  function cleanItem({ done, kg, actualSets, actualReps, ...x }) {
    return x;
  }
  function list(key, items, repeat = false) {
    const clean = items.map(cleanItem);
    if (key === "ex") {
      const p = { ...plan, ex: items };
      const finished = items.length > 0 && items.every((x) => x.done);
      const changed =
        finished !== !!d.complete && (finished || plan.ex.every((x) => x.done));
      update(
        {
          plan: p,
          ...(changed ? { complete: finished } : {}),
          ...(finished && d.started
            ? { started: null, minutes: round((d.minutes || 0) + elapsed / 60) }
            : {}),
        },
        repeat ? { ["p" + dow]: { ...p, ex: clean } } : {},
      );
    } else
      update(
        { [key]: items },
        repeat ? { [key]: clean.filter((x) => x.repeat !== "Once") } : {},
      );
  }
  function edit(title, fields, submit) {
    M({ title, fields, submit });
  }
  function go(i) {
    if (i === 0 || (i === 8 && group !== 8)) T(today);
    P(i);
    filterBy("All");

    M(null);
    A("");
    window.scrollTo(0, 0);
  }
  const streak = (test) => {
    let s = date,
      n = 0;
    if (!test(db.days[s])) s = shift(s, -1);
    while (db.days[s] && test(db.days[s])) {
      n++;
      s = shift(s, -1);
    }
    return n;
  };

  function log(k) {
    if (macros.includes(k)) {
      go(4);
      return;
    }
    edit(
      "Log " + k.toLowerCase(),
      [
        [
          "value",
          "Daily total (" + units[k] + ")",
          v[k],
          "number",
          0,
          k === "Sleep" ? 24 : undefined,
          k === "Steps" || k === "Fish Oil" ? 1 : 0.01,
        ],
      ],
      (x) => update({ [k]: x.value }),
    );
  }
  const taskFields = (x) => [
    ["name", "Task", x.name],
    ["time", "Time", x.time, "time"],
    ["priority", "Priority", x.priority, ["Normal", "High", "Low"]],
    ["repeat", "Repeat", x.repeat, ["Daily", "Once"]],
  ];
  function task(i = -1) {
    edit(
      i < 0 ? "Add task" : "Edit task",
      taskFields(d.tasks[i] || { time: "08:00", repeat: "Once" }),
      (x) => {
        if (
          d.tasks.some(
            (t, j) => i !== j && x.name === t.name && x.time === t.time,
          )
        )
          return alert("This task is already scheduled.");
        filterBy("All");
        const a = d.tasks.slice();
        if (i < 0) a.push({ ...x, personal: true });
        else a[i] = { ...a[i], ...x, personal: true };
        list(
          "tasks",
          a.sort((a, b) => a.time.localeCompare(b.time)),
          true,
        );
      },
    );
  }
  function check(on, fn) {
    return (
      <input
        type="checkbox"
        className="check"
        aria-label="Toggle completion"
        checked={!!on}
        onChange={fn}
      />
    );
  }
  function remove(key, i) {
    if (confirm("Delete this item?"))
      list(
        key,
        (key === "ex" ? plan.ex : d[key]).filter((_, j) => i !== j),
        key !== "runs",
      );
  }
  function controls(key, i, fn) {
    return (
      <>
        <button type="button" title="Edit" onClick={fn}>
          <Pencil />
        </button>
        <button type="button" title="Delete" onClick={() => remove(key, i)}>
          <Trash2 />
        </button>
      </>
    );
  }
  function schedule() {
    const phase = (x) =>
      x.time < "12:00" ? "Morning" : x.time < "18:00" ? "Afternoon" : "Evening";
    const rows = d.tasks
      .map((x, i) => ({ x, i }))
      .filter(
        ({ x }) =>
          todo.includes(x) &&
          (filter === "All" ||
            filter === phase(x) ||
            filter === (x.done ? "Completed" : "Pending")),
      );

    return (
      <section>
        <header>
          <CalendarDays />
          <h2>My tasks</h2>
          <button
            type="button"
            onClick={() => M({ quick: true, title: "Quick add" })}
          >
            Quick add
          </button>
          {d.tasks.length > 0 && (
            <button
              type="button"
              onClick={() => {
                const recurring =
                  date >= today && d.tasks.some((x) => x.repeat !== "Once");
                const message =
                  "Remove all " +
                  d.tasks.length +
                  " tasks for " +
                  date +
                  ", including completed tasks? " +
                  (recurring
                    ? "Daily repeats will also stop on future unlogged days. "
                    : "") +
                  "Other saved days and habits will stay unchanged.";
                if (confirm(message)) {
                  list("tasks", [], recurring);
                  filterBy("All");
                }
              }}
            >
              <Trash2 /> Remove all
            </button>
          )}
          <button type="button" className="primary" onClick={() => task()}>
            <Plus /> Add task
          </button>
        </header>
        {todo.length > 0 ? (
          <>
            <div className="row muted">
              {done(todo)} of {todo.length} tasks completed{" "}
              <b className="ml-auto">{rate(todo)}%</b>
            </div>
            <Bar value={rate(todo)} />
            <div className="tabs filters">
              {[
                "All",
                "Pending",
                "Completed",
                "Morning",
                "Afternoon",
                "Evening",
              ].map((t) => (
                <button
                  type="button"
                  key={t}
                  className={filter === t ? "active" : ""}
                  onClick={() => filterBy(t)}
                >
                  {t}
                </button>
              ))}
            </div>
            {!rows.length && <p>No tasks in this view.</p>}
          </>
        ) : (
          <p>No tasks yet. Add your first personal task.</p>
        )}
        {rows.map(({ x, i }) => (
          <div className="item" key={i}>
            {check(x.done, () =>
              list(
                "tasks",
                d.tasks.map((y, j) => (j === i ? { ...y, done: !y.done } : y)),
              ),
            )}
            <small className="time">{time(x.time)}</small>
            <span
              className={"grow " + (x.done ? "line-through opacity-50" : "")}
            >
              {x.name} {x.priority !== "Normal" && <small>{x.priority}</small>}
            </span>
            {
              <div className="row">
                {[-1, 1].map((n) => (
                  <button
                    type="button"
                    key={n}
                    title={n < 0 ? "Move up" : "Move down"}
                    disabled={!d.tasks[i + n]}
                    onClick={() => {
                      const a = d.tasks.slice();
                      a.splice(i + n, 0, a.splice(i, 1)[0]);
                      list("tasks", a, true);
                    }}
                  >
                    {n < 0 ? <ChevronUp /> : <ChevronDown />}
                  </button>
                ))}
                {controls("tasks", i, () => task(i))}
              </div>
            }
          </div>
        ))}
      </section>
    );
  }
  function nutrition() {
    return (
      <section className="intakeCard">
        <header>
          <Utensils />
          <h2>Nutrition</h2>
          <strong>
            {fmt(v.Calories)} / {fmt(g.Calories)} kcal
          </strong>
        </header>
        <p>Enter your daily totals below. Changes save automatically.</p>
        <div className="intakeGrid">
          {[...macros, "Water", "Creatine", "Fish Oil"].map((k) => (
            <IntakeField
              key={date + k}
              name={k}
              total={v[k]}
              target={g[k]}
              manual={d.intake?.[k] != null}
              change={(amount) => {
                if (k === "Water") {
                  update({ Water: amount });
                  return;
                }
                const intake = { ...d.intake };
                if (amount === null) delete intake[k];
                else intake[k] = amount;
                update({ intake });
              }}
            />
          ))}
        </div>
        <footer className="intakeActions">
          <button type="button" onClick={() => go(9)}>
            <Pencil /> Edit goals
          </button>
        </footer>
      </section>
    );
  }
  function chart(k = metric) {
    const dates =
        page === 13
          ? validRange
            ? Object.keys(lookup)
                .filter((s) => s >= begin && s <= finish)
                .sort()
            : []
          : range(date, page === 0 ? 7 : period),
      values = dates.map((s) => lookup[s]?.[k]),
      max = Math.max(1, ...values.filter(Number.isFinite)),
      valid = values
        .filter(Number.isFinite)
        .filter(
          (n) => !["Weight", "Waist", "Pace", "Strength"].includes(k) || n > 0,
        ),
      avg = round(
        sum(
          valid.map((n) => ({ n })),
          "n",
        ) / (valid.length || 1),
      );
    const active = dates.includes(focus)
        ? focus
        : (dates.at(-1) ?? (page === 13 ? finish : date)),
      u = units[k] || "%";
    return (
      <section>
        <header>
          <ChartNoAxesCombined />
          <h2>{page === 0 ? "Weekly discipline" : k + " progress"}</h2>
          {page === 0 ? (
            <button type="button" onClick={() => go(8)}>
              Progress <ArrowRight />
            </button>
          ) : (
            page !== 13 && (
              <select
                aria-label="Period"
                value={period}
                onChange={(e) => F(+e.target.value)}
              >
                {[1, 7, 30, 365].map((n, i) => (
                  <option key={n} value={n}>
                    {["Daily", "Weekly", "Monthly", "Yearly"][i]}
                  </option>
                ))}
              </select>
            )
          )}
        </header>
        {page === 13 && (
          <select
            aria-label="Metric"
            value={metric}
            onChange={(e) => K(e.target.value)}
          >
            {Object.keys(v).map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        )}
        <p>
          {active} ·{" "}
          {dates.length > 0 &&
          lookup[active] &&
          (!["Weight", "Waist", "Strength", "Pace"].includes(k) ||
            lookup[active][k])
            ? lookup[active][k] + " " + u
            : "No entry"}
        </p>
        <div className="plot">
          {dates.map((s, i) => (
            <button
              type="button"
              key={s}
              title={s}
              onFocus={() => A(s)}
              onPointerEnter={() => A(s)}
              onClick={() => A(s)}
              className={active === s ? "active" : ""}
            >
              <i
                style={{
                  height: Math.max(1, (100 * (values[i] || 0)) / max) + "%",
                }}
              />
            </button>
          ))}
        </div>
        <div className="row justify-between">
          {(dates.length <= 7 ? dates : [dates[0], dates.at(-1)!]).map((s) => (
            <small key={s}>
              {dates.length <= 7 && page !== 13
                ? weekdays[new Date(s + "T12:00").getDay()].slice(0, 3)
                : s}
            </small>
          ))}
        </div>
        <p>
          {valid.length
            ? avg +
              " " +
              u +
              " average across " +
              valid.length +
              " recorded days · Highest " +
              Math.max(...valid) +
              " " +
              u
            : "No records in this period."}
        </p>
      </section>
    );
  }
  function calendar(label, fn) {
    const cells =
      page === 13
        ? Object.keys(lookup)
            .filter((s) => s >= begin && s <= finish)
            .sort()
        : range(date, 35);
    if (!cells.length) return null;
    return (
      <section>
        <h3>{label}</h3>
        <p>
          {page === 13 ? "Recorded days in range" : "Last 35 days"} · Select a
          day to review
        </p>
        <div className="grid grid-cols-7 gap-2 heat">
          {cells.map((s) => (
            <button
              type="button"
              title={s + " · " + fn(db.days[s]) + "%"}
              key={s}
              className="cell"
              style={{
                background:
                  "color-mix(in srgb,var(--green) " +
                  (6 + fn(db.days[s]) * 0.65) +
                  "%,var(--card))",
                color: fn(db.days[s]) > 65 ? "var(--bg)" : "",
              }}
              onClick={() => {
                T(s);
                if (page === 13) {
                  setSpan("custom");
                  setFrom(s);
                  setUntil(s);
                  window.scrollTo(0, 0);
                }
              }}
            >
              {page === 13 ? s.slice(5) : +s.slice(-2)}
            </button>
          ))}
        </div>
      </section>
    );
  }
  const runs = past.flatMap((s) => db.days[s].runs.map((x) => ({ ...x, s }))),
    lifts = past.flatMap((s) =>
      db.days[s].plan.ex
        .filter((x) => x.done && x.kg != null)
        .map((x) => ({ ...x, s })),
    );
  const best = (name) =>
    Math.max(
      0,
      ...lifts.filter((x) => x.name === name && x.s < date).map((x) => x.kg),
    );
  const runTotal = round(
    sum(
      runs.filter((x) => x.s >= shift(date, -((dow + 6) % 7))),
      "km",
    ),
  );
  function exercise(i = -1, logging = false) {
    const x = plan.ex[i] || { sets: 3, reps: 10 };
    edit(
      logging ? "Log performance" : i < 0 ? "New exercise" : "Edit exercise",
      [
        ...(logging
          ? []
          : [
              ["name", "Exercise", x.name],
              ["muscle", "Target muscle", x.muscle],
            ]),
        ...(logging
          ? [
              [
                "actualSets",
                "Sets completed",
                x.actualSets ?? x.sets,
                "number",
                1,
                100,
                1,
              ],
              [
                "actualReps",
                x.timed ? "Seconds per set" : "Repetitions per set",
                x.actualReps ?? x.reps,
                "number",
                1,
                1000,
                1,
              ],
            ]
          : [
              ["sets", "Sets", x.sets, "number", 1, 100, 1],
              ["reps", "Reps or seconds per set", x.reps, "number", 1, 1000, 1],
              [
                "upper",
                "Upper end of range (optional)",
                x.upper,
                "optional",
                1,
                1000,
                1,
              ],
              [
                "mode",
                "Unit",
                x.timed ? "Seconds" : "Reps",
                ["Reps", "Seconds"],
              ],
            ]),
        ...(logging ? [["kg", "Weight lifted (kg)", x.kg, "number"]] : []),
      ],
      (y) => {
        if (!logging) {
          y.timed = y.mode === "Seconds";
          y.upper = Math.max(y.upper || 0, y.reps);
          y.recovery = false;
        }
        const a = plan.ex.slice();
        if (i < 0) a.push(y);
        else a[i] = { ...x, ...y, done: logging || x.done };
        list("ex", a, !logging);
      },
    );
  }
  function workout() {
    return (
      <>
        <section className="splitAfter">
          <header>
            <Dumbbell />
            <h2>Weekly split</h2>
          </header>
          {weekdays.map((_, j) => {
            const i = (j + 1) % 7,
              s = shift(date, j - ((dow + 6) % 7)),
              p = day(db, s).plan;
            return (
              <div key={s} className={"item " + (i === dow ? "selected" : "")}>
                <button
                  type="button"
                  className="grow text-left"
                  onClick={() => T(s)}
                >
                  {weekdays[i]} · {p.name} <small>{p.run}</small>
                </button>
                <button
                  type="button"
                  title="Edit split"
                  onClick={() =>
                    edit(
                      "Edit " + weekdays[i],
                      [
                        ["name", "Workout", p.name],
                        ["run", "Running", p.run],
                      ],
                      (x) => {
                        const body = day(db, s),
                          next = { ...p, ...x };
                        save({
                          ...db,
                          days: { ...db.days, [s]: { ...body, plan: next } },
                          templates:
                            s < today
                              ? db.templates
                              : {
                                  ...db.templates,
                                  [s]: {
                                    ...db.templates[s],
                                    ["p" + i]: {
                                      ...next,
                                      ex: p.ex.map(cleanItem),
                                    },
                                  },
                                },
                        });
                      },
                    )
                  }
                >
                  <Pencil />
                </button>
              </div>
            );
          })}
        </section>
        <section>
          <header>
            <h2>
              {plan.name} · {rate(plan.ex)}%
            </h2>
            <button type="button" onClick={() => exercise()}>
              <Plus /> Exercise
            </button>
          </header>
          <Bar value={rate(plan.ex)} />
          <p>
            {done(plan.ex)} / {plan.ex.length} completed · {plan.run}
          </p>
          <button
            type="button"
            onClick={() => {
              if (
                confirm(
                  "Replace this day's plan and lift entries with the hybrid default?",
                )
              ) {
                const p = split[dow];
                update({ plan: p, complete: false }, { ["p" + dow]: p });
              }
            }}
          >
            Restore hybrid plan
          </button>
          <div className="row restChoices">
            <Timer /> Rest{" "}
            {[30, 60, 90, 120].map((n) => (
              <button type="button" key={n} onClick={() => startRest(n)}>
                {n}s
              </button>
            ))}
          </div>
          {plan.ex.map((x, i) => {
            if (x.recovery)
              return (
                <div className="item" key={i}>
                  {check(x.done, () =>
                    list(
                      "ex",
                      plan.ex.map((y, j) =>
                        i === j ? { ...y, done: !y.done } : y,
                      ),
                    ),
                  )}
                  <span className="grow">{x.name}</span>
                  {controls("ex", i, () =>
                    edit(
                      "Recovery activity",
                      [["name", "Activity", x.name]],
                      (z) =>
                        list(
                          "ex",
                          plan.ex.map((y, j) => (i === j ? { ...x, ...z } : y)),
                          true,
                        ),
                    ),
                  )}
                </div>
              );
            const last = lifts
              .filter((l) => l.name === x.name && l.s < date)
              .at(-1);
            return (
              <div className="item" key={i}>
                {check(x.done, () =>
                  x.done
                    ? list(
                        "ex",
                        plan.ex.map((a, j) =>
                          j === i ? { ...a, done: false } : a,
                        ),
                      )
                    : exercise(i, true),
                )}
                <div className="grow">
                  {x.name} · {x.muscle}
                  <p>
                    {x.sets} × {x.reps}
                    {x.upper > x.reps ? "–" + x.upper : ""}
                    {x.timed ? " sec" : ""}
                    {x.done && x.actualSets
                      ? " · Logged " +
                        x.actualSets +
                        " × " +
                        x.actualReps +
                        (x.timed ? " sec" : "")
                      : ""}
                    {x.done &&
                      " · " +
                        x.kg +
                        " kg " +
                        (x.kg > best(x.name) ? " · PR" : "")}
                  </p>
                  <small>
                    {last
                      ? "Previous " +
                        (last.actualSets ?? last.sets) +
                        " × " +
                        (last.actualReps ?? last.reps) +
                        " at " +
                        last.kg +
                        " kg" +
                        (x.done ? " · Δ " + round(x.kg - last.kg) + " kg" : "")
                      : "No previous lift"}
                  </small>
                </div>
                <button
                  type="button"
                  title="Start 90 second rest"
                  onClick={() => startRest(90)}
                >
                  <Timer />
                </button>
                <button type="button" onClick={() => exercise(i, true)}>
                  Log
                </button>
                {controls("ex", i, () => exercise(i))}
              </div>
            );
          })}
          <div className="item">
            {check(d.complete, () =>
              update({
                complete: !d.complete,
                ...(d.started && !d.complete
                  ? {
                      started: null,
                      minutes: round((d.minutes || 0) + elapsed / 60),
                    }
                  : {}),
              }),
            )}{" "}
            Workout complete {stopwatch()}
            <button type="button" className="ml-auto" onClick={duration}>
              {d.minutes || 0} min <Pencil />
            </button>
          </div>
        </section>
      </>
    );
  }
  const elapsed = d.started
    ? Math.max(0, Math.floor((clock.getTime() - d.started) / 1000))
    : 0;
  function startRest(seconds: number) {
    if (notice === "Rest complete") N("");
    E(Date.now() + seconds * 1000);
  }
  function timerDisplay(seconds: number) {
    const pad = (n: number) => String(n).padStart(2, "0");
    return pad(Math.floor(seconds / 60)) + ":" + pad(seconds % 60);
  }
  function stopwatch() {
    return (
      <button
        type="button"
        aria-label={d.started ? "Stop timer" : "Start timer"}
        onClick={() =>
          d.started
            ? update({
                started: null,
                minutes: round(
                  (d.minutes || 0) +
                    Math.max(0, Date.now() - d.started) / 60000,
                ),
              })
            : update({ started: Date.now() })
        }
      >
        <Timer />
        {d.started ? "Stop ? " + timerDisplay(elapsed) : "Start timer"}
      </button>
    );
  }
  function duration() {
    edit(
      "Workout duration",
      [["minutes", "Duration in minutes", d.minutes, "number"]],
      (x) => update(x),
    );
  }
  function food(meal, i = -1, name = "") {
    const a = d.menu[i],
      key = a?.name || name || Object.keys(catalog)[0];
    edit(
      i < 0 ? "Log food" : "Meal entry",
      [
        ["name", "Food", key, Object.keys(catalog)],
        [
          "qty",
          "Quantity in selected unit",
          a?.qty || (catalog[key][0] === "each" ? 1 : 100),
          "number",
          0.01,
        ],
        ["meal", "Meal", meal, meals],
      ],
      (x) => {
        const b = d.menu.slice(),
          item = {
            ...x,
            values: catalog[x.name],
            done: i < 0 ? true : !!a.done,
          };
        const exists = b.findIndex(
          (y, j) => j !== i && y.meal === x.meal && y.name === x.name,
        );
        if (exists !== -1) {
          if (i === -1 && !b[exists].done) {
            b[exists] = item;
            list("menu", b);
            return;
          }
          return alert("Food already added. Edit its quantity in Nutrition.");
        }
        if (i < 0) b.push(item);
        else b[i] = { ...a, ...item };
        list("menu", b, page === 4);
      },
    );
  }
  function diet() {
    const previous = db.days[shift(date, -1)];
    function applyMenu(items, m?) {
      if (
        confirm(
          "Replace " + (m || "the day's meals") + " with unchecked portions?",
        )
      )
        update({
          menu: [
            ...(m ? d.menu.filter((y) => y.meal !== m) : []),
            ...items.map((y) => ({ ...y, done: false })),
          ],
        });
    }

    return (
      <>
        {nutrition()}
        <details className="mealTools">
          <summary>Meals & food library</summary>
          <div className="stack">
            {Object.keys(d.intake || {}).length > 0 && (
              <p>
                Manual totals take priority. Select “Use meals” beside a
                nutrient to calculate it from logged foods again.
              </p>
            )}
            <section>
              <header>
                <h2>Favourite meals</h2>
                <button
                  type="button"
                  disabled={!previous}
                  onClick={() => applyMenu(previous.menu)}
                >
                  Copy yesterday
                </button>
              </header>
              {!previous && <p>No previous day logged.</p>}
              {Object.keys(db.favourites || {}).length ? (
                Object.entries<any>(db.favourites).map(([name, items]) => (
                  <div className="row" key={name}>
                    <button
                      type="button"
                      onClick={() => applyMenu(items, items[0].meal)}
                    >
                      {name} · {items[0].meal} <Plus />
                    </button>
                    <button
                      type="button"
                      title="Remove favourite"
                      onClick={() => {
                        const favourites = { ...db.favourites };
                        delete favourites[name];
                        save({ ...db, favourites });
                      }}
                    >
                      <Trash2 />
                    </button>
                  </div>
                ))
              ) : (
                <p>Save a meal below to reuse its portions.</p>
              )}
            </section>
            <section>
              <header>
                <h2>Food library</h2>
                <button
                  type="button"
                  onClick={() =>
                    edit(
                      "Custom food",
                      [
                        ["name", "Unique name"],
                        ["unit", "Serving basis", "g", ["g", "ml", "each"]],
                        ...macros.map((k) => [
                          k,
                          k + " per 100 g / 100 ml or per item",
                          undefined,
                          "number",
                        ]),
                      ],
                      (x) => {
                        if (x.name in catalog) {
                          alert("Name already used");
                          return;
                        }
                        save({
                          ...db,
                          foods: {
                            ...db.foods,
                            [x.name]: [x.unit, ...macros.map((k) => x[k])],
                          },
                        });
                      },
                    )
                  }
                >
                  <Plus /> Custom food
                </button>
              </header>
              <input
                type="search"
                placeholder="Search foods…"
                value={query}
                onChange={(e) => Q(e.target.value)}
              />
              {query &&
                Object.keys(catalog)
                  .filter((k) => k.toLowerCase().includes(query.toLowerCase()))
                  .map((k) => (
                    <button
                      type="button"
                      key={k}
                      onClick={() => food("Breakfast", -1, k)}
                    >
                      <Plus />
                      {k}
                    </button>
                  ))}
              <p>
                Estimates from{" "}
                <a href="https://fdc.nal.usda.gov/">USDA FoodData Central</a>{" "}
                and product labels including{" "}
                <a href="https://www.healthifyme.com/web/nutrifacts/alpino-super-oats-chocolate-9e9fff5863">
                  chocolate oats
                </a>
                . Check your pack and adjust portions. Edit chicken to select
                paneer. Creatine is counted once, pre-workout.
              </p>
            </section>
            {meals.map((m) => {
              const a = d.menu.filter((x) => x.meal === m);
              return (
                <section key={m}>
                  <header>
                    {!!a.length &&
                      check(done(a) === a.length, () =>
                        list(
                          "menu",
                          d.menu.map((x) =>
                            x.meal === m
                              ? { ...x, done: done(a) !== a.length }
                              : x,
                          ),
                        ),
                      )}
                    <h2>{m}</h2>
                    {!!a.length && (
                      <button
                        type="button"
                        onClick={() =>
                          edit(
                            "Save favourite",
                            [["label", "Meal name", m]],
                            (x) => {
                              if (
                                db.favourites?.[x.label] &&
                                !confirm("Replace this favourite?")
                              )
                                return;
                              save({
                                ...db,
                                favourites: {
                                  ...db.favourites,
                                  [x.label]: a.map(cleanItem),
                                },
                              });
                            },
                          )
                        }
                      >
                        Save meal
                      </button>
                    )}
                    <button type="button" onClick={() => food(m)}>
                      <Plus /> Food
                    </button>
                  </header>
                  {d.menu.map(
                    (x, i) =>
                      x.meal === m && (
                        <div key={i} className="item">
                          {check(x.done, () =>
                            list(
                              "menu",
                              d.menu.map((y, j) =>
                                j === i ? { ...y, done: !y.done } : y,
                              ),
                            ),
                          )}
                          <span className="grow">
                            {x.name}{" "}
                            <small>
                              {x.qty} {x.values[0]} ·{" "}
                              {round(
                                (x.qty * x.values[1]) /
                                  (x.values[0] === "each" ? 1 : 100),
                              )}{" "}
                              kcal
                            </small>
                          </span>
                          {controls("menu", i, () => food(m, i))}
                        </div>
                      ),
                  )}
                </section>
              );
            })}
            {chart("Calories")}
          </div>
        </details>
      </>
    );
  }
  function run(i = -1) {
    const r = d.runs[i] || {};
    edit(
      "Run",
      [
        ["kind", "Category", r.kind, ["Easy", "Tempo", "Long"]],
        ["km", "Distance (km)", r.km, "number", 0.01],
        ["min", "Duration (minutes)", r.min, "number", 0.01],
      ],
      (x) => {
        const a = d.runs.slice();
        if (
          a.some(
            (y, j) =>
              i !== j && y.km === x.km && y.min === x.min && y.kind === x.kind,
          ) &&
          !confirm("An identical run exists. Log another?")
        )
          return;
        a[i < 0 ? a.length : i] = { ...x, weight: weight };
        update({ runs: a });
      },
    );
  }
  const weight =
    [...history].reverse().find((x) => x.Weight)?.Weight || db.weight;
  function gym() {
    return (
      <>
        <section>
          <header>
            <h2>
              {weight} kg · {db.height} cm · {db.age} years
            </h2>
            <button type="button" onClick={() => go(9)}>
              <Pencil />
            </button>
          </header>
          <p>
            {db.aim} · {g.Running}K
          </p>
          <button type="button" className="primary" onClick={() => go(3)}>
            {plan.name} <ArrowRight />
          </button>{" "}
          {stopwatch()}{" "}
          <button type="button" onClick={duration}>
            <Clock4 /> {d.minutes || 0} min
          </button>
        </section>
        <section>
          <header>
            <h2>Body measurements</h2>
            <button
              type="button"
              onClick={() =>
                edit(
                  "Measurements",
                  ["weight", "chest", "waist", "arms", "hips", "thigh"].map(
                    (k) => [
                      k,
                      k + (k === "weight" ? " (kg)" : " (cm)"),
                      d[k],
                      "optional",
                      0.01,
                    ],
                  ),
                  (x) => update(x),
                )
              }
            >
              <Pencil />
            </button>
          </header>
          {["weight", "chest", "waist", "arms", "hips", "thigh"].map((k) => (
            <span className="mr-4 capitalize" key={k}>
              {k} {d[k] || "—"}{" "}
            </span>
          ))}
          <p>Progress photos</p>
          <input
            type="file"
            accept="image/*"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              try {
                const img = await createImageBitmap(f),
                  canvas = document.createElement("canvas"),
                  scale = Math.min(1, 900 / Math.max(img.width, img.height));
                canvas.width = img.width * scale;
                canvas.height = img.height * scale;
                canvas
                  .getContext("2d")!
                  .drawImage(img, 0, 0, canvas.width, canvas.height);
                update({
                  photos: [...d.photos, canvas.toDataURL("image/jpeg", 0.74)],
                });
              } catch {
                alert("Choose a supported image");
              }
            }}
          />
          {d.photos.map((p, i) => (
            <div key={i}>
              <img src={p} className="max-h-80" alt="Progress" />
              <button
                type="button"
                onClick={() =>
                  confirm("Remove photo?") &&
                  update({ photos: d.photos.filter((y) => y !== p) })
                }
              >
                Remove
              </button>
            </div>
          ))}
        </section>
        <button
          type="button"
          className="justify-self-start"
          onClick={() => go(12)}
        >
          Compare photos & view reports <ArrowRight />
        </button>
        {chart("Weight")}
        {calendar("Gym attendance", (a) => (gymDay(a) ? 100 : 0))}
        <section>
          <h2>{db.weeks || 8}-week transformation</h2>
          <p>Starting {db.start} · recorded workouts</p>
          {Array.from({ length: db.weeks || 8 }, (_, i) => {
            const start = shift(db.start, i * 7),
              a = history.filter(
                (h) =>
                  h.s >= start &&
                  h.s <= shift(start, 6) &&
                  h.Gym &&
                  gymDay(db.days[h.s]),
              );
            return (
              <button
                type="button"
                key={i}
                className="item w-full"
                onClick={() => T(start)}
              >
                Week {i + 1} · {start}{" "}
                <b className="ml-auto">{a.length} sessions</b>
              </button>
            );
          })}
        </section>
        <section>
          <h2>Personal records</h2>
          {!lifts.length && <p>Log your first lift in Workout Plan.</p>}
          {[...new Set<string>(lifts.map((x) => x.name))].map((n) => (
            <div className="item" key={n}>
              {n} ·{" "}
              {Math.max(...lifts.filter((x) => x.name === n).map((x) => x.kg))}{" "}
              kg
            </div>
          ))}
        </section>
      </>
    );
  }
  function settings() {
    return (
      <>
        <section>
          <header>
            <h2>Profile</h2>
            <button
              type="button"
              onClick={() =>
                edit(
                  "Profile",
                  [
                    ["name", "Name", db.name],
                    ["age", "Age", db.age, "number", 1, 120, 1],
                    ["height", "Height (cm)", db.height, "number", 1],
                    ["weight", "Starting weight (kg)", db.weight, "number", 1],
                    ["aim", "Goal", db.aim],
                    ["start", "Transformation start", db.start, "date"],
                    [
                      "weeks",
                      "Transformation weeks",
                      db.weeks || 8,
                      "number",
                      1,
                      52,
                      1,
                    ],
                    [
                      "gymDays",
                      "Gym days per week",
                      db.gymDays ?? 5,
                      "number",
                      0,
                      7,
                      1,
                    ],
                    [
                      "runDays",
                      "Run days per week",
                      db.runDays ?? 3,
                      "number",
                      0,
                      7,
                      1,
                    ],
                  ],
                  (x) => save({ ...db, ...x }),
                )
              }
            >
              <Pencil />
            </button>
          </header>
          {db.name} · {db.age} years · {db.height} cm · {db.weight} kg
          <p>{db.aim}</p>
          <div className="wallControls">
            <label>
              Dashboard background
              <select
                value={db.wallpaper ?? "portrait"}
                onChange={(e) => save({ ...db, wallpaper: e.target.value })}
              >
                <option value="mountains">Mountain landscape</option>
                <option value="portrait">Personal portrait</option>
              </select>
            </label>
            <button
              type="button"
              role="switch"
              aria-label="Background animation"
              aria-checked={db.animateScene !== false}
              onClick={() =>
                save({ ...db, animateScene: db.animateScene === false })
              }
            >
              Background animation{" "}
              <span>{db.animateScene === false ? "Off" : "On"}</span>
            </button>
            <small>
              Mountain lighting follows Indian Standard Time. Your device’s
              reduced-motion setting takes priority.
            </small>
          </div>
          <button
            type="button"
            onClick={() => {
              const toggle = () => save({ ...db, light: !db.light });
              if (
                !document.startViewTransition ||
                matchMedia("(prefers-reduced-motion: reduce)").matches
              )
                toggle();
              else document.startViewTransition(() => flushSync(toggle));
            }}
          >
            <Sun /> {db.light ? "Dark" : "Light"} mode
          </button>
          <button
            type="button"
            onClick={async () => {
              if (!db.notify && "Notification" in window)
                await Notification.requestPermission().catch(() => {});
              save({ ...db, notify: !db.notify });
            }}
          >
            <Bell /> Reminders {db.notify ? "on" : "off"}
          </button>
          <p>
            Task alerts run while this app is open. Allow browser notifications
            for desktop alerts.
          </p>
          <button
            type="button"
            onClick={() => {
              if(import.meta.env.MODE==="android" && (window as any).Akhil){
                (window as any).Akhil.exportJournal(JSON.stringify(db));
                return;
              }
              const a = document.createElement("a");
              a.href = URL.createObjectURL(
                new Blob([JSON.stringify(db)], { type: "application/json" }),
              );
              a.download = "Akhil-" + today + ".json";
              a.click();
              setTimeout(() => URL.revokeObjectURL(a.href), 5000);
            }}
          >
            Export journal (JSON)
          </button>
        </section>
        <section>
          <header>
            <h2>Goals</h2>
            <button
              type="button"
              onClick={() =>
                edit(
                  "Update goals",
                  Object.keys(goals).map((k) => [
                    k,
                    k + " (" + units[k] + ")",
                    g[k],
                    "number",
                    k === "Steps" || k === "Fish Oil" ? 1 : 0.01,
                    k === "Sleep" ? 24 : undefined,
                    k === "Steps" || k === "Fish Oil" ? 1 : 0.01,
                  ]),
                  (x) => update({ goals: x }, { goals: x }),
                )
              }
            >
              <Pencil />
            </button>
          </header>
          {Object.keys(g).map((k) => (
            <div key={k} className="item">
              {k}
              <b className="ml-auto">
                {fmt(g[k])} {units[k]}
              </b>
            </div>
          ))}
        </section>
        <section>
          <h2>{user ? "Cloud journal" : "Local journal"}</h2>
          <p>
            Local entries stay in this browser. Signed-in journals are separate.
          </p>
          <Account user={user} recovery={false} close={() => go(0)} />
        </section>
      </>
    );
  }
  function tabs(items) {
    return (
      <div className="tabs">
        {items.map((i) => (
          <button
            type="button"
            key={i}
            className={page === i ? "active" : ""}
            onClick={() => go(i)}
          >
            {i === 8
              ? "Daily log"
              : i === 13
                ? "Analytics"
                : i === 10
                  ? "Overview"
                  : i === 12
                    ? "Transformation"
                    : pages[i]}
          </button>
        ))}
      </div>
    );
  }
  function home() {
    return (
      <div
        className={
          "dailyFocus " +
          (db.wallpaper !== "mountains" ? "portraitMode" : "mountainMode") +
          (db.animateScene === false ? " stillScene" : "")
        }
      >
        {db.wallpaper !== "mountains" ? (
          <img
            className="focusPortrait"
            alt=""
            src={import.meta.env.BASE_URL+"athlete.jpg"}
            fetchPriority="high"
            width="1181"
            height="1332"
          />
        ) : (
          <Mountain enabled={db.animateScene !== false} clock={clock} />
        )}
        <div className="focusClock">
          <time dateTime={today}>
            {clock.toLocaleDateString("en-IN", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
              timeZone: zone,
            })}
          </time>
          <div className="liveTime">
            {clock.toLocaleTimeString("en-US", {
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
              timeZone: zone,
            })}{" "}
            <small>IST</small>
          </div>
        </div>
        <Ring value={v.Discipline} label="Today’s discipline score" />
        <h1>
          Become <em>1% Better</em> Every Day.
        </h1>
      </div>
    );
  }
  function habitsPanel() {
    const habit = (i = -1) =>
      edit("Habit", [["name", "Habit name", d.habits[i]?.name]], (x) => {
        const a = d.habits.slice();
        if (a.some((h, j) => j !== i && h.name === x.name))
          return alert("Habit already exists.");
        a[i < 0 ? a.length : i] = { ...a[i], ...x };
        list("habits", a, true);
      });
    return (
      <>
        <section>
          <header>
            <ListChecks />
            <h2>Habits · {v.Habits}%</h2>
            <button type="button" onClick={() => habit()}>
              <Plus /> Habit
            </button>
          </header>
          <button type="button" onClick={() => go(10)}>
            Athlete checklist <ArrowRight />
          </button>
          <Bar value={v.Habits} />
          {dailyHabits.map(
            (x, i) =>
              eligible(d, x) && (
                <div className="item" key={i}>
                  {check(x.done, () =>
                    list(
                      "habits",
                      d.habits.map((a, j) =>
                        i === j ? { ...a, done: !x.done } : a,
                      ),
                    ),
                  )}
                  <span className="grow">
                    {x.name}{" "}
                    {g[x.name] ? fmt(g[x.name]) + " " + units[x.name] : ""}
                  </span>
                  <small>
                    {streak(
                      (a) =>
                        a &&
                        habitValues(a, stats(a)).some(
                          (y) => y.name === x.name && y.done,
                        ),
                    )}{" "}
                    day streak
                  </small>
                  {controls("habits", i, () => habit(i))}
                </div>
              ),
          )}
        </section>
        {calendar("Habit completion", (a) => (a ? stats(a).Habits : 0))}
      </>
    );
  }
  function content() {
    switch (page) {
      case 0:
        return home();
      case 1:
        return schedule();
      case 2:
        return gym();
      case 3:
        return workout();
      case 4:
        return diet();
      case 5:
        return (
          <>
            <section className="step row">
              <Ring value={pct(v.Steps, g.Steps)} label="Step goal" />
              <div>
                <h2>
                  {fmt(v.Steps)} / {fmt(g.Steps)} steps
                </h2>
                <p>
                  {fmt(Math.max(0, g.Steps - v.Steps))} left · about{" "}
                  {round((v.Steps * db.height * 0.414) / 100000)} km · ~
                  {Math.round(
                    ((v.Steps * db.height * 0.414) / 100000) * weight * 0.5,
                  )}{" "}
                  kcal
                </p>
                <p>
                  {streak((a) => a && a.Steps >= a.goals.Steps)} day streak ·
                  Highest {Math.max(0, ...history.map((h) => h.Steps))}
                </p>
                <button
                  type="button"
                  className="primary"
                  onClick={() => log("Steps")}
                >
                  Enter steps
                </button>
                <button type="button" onClick={() => go(9)}>
                  Adjust goal
                </button>
              </div>
            </section>
            <p>
              Manual entry · This browser has no direct Apple Health or Android
              Health Connect access.
            </p>
            <section>
              <header>
                <h2>Quick add</h2>
              </header>
              {[500, 1000, 2000].map((n) => (
                <button
                  type="button"
                  key={n}
                  className="primary mr-2"
                  onClick={() => update({ Steps: v.Steps + n })}
                >
                  +{fmt(n)}
                </button>
              ))}
            </section>
            {chart("Steps")}
          </>
        );
      case 6:
        return (
          <>
            <section>
              <header>
                <Activity />
                <h2>{v.Running} km today</h2>
                <button type="button" className="primary" onClick={() => run()}>
                  <Plus /> Log run
                </button>
              </header>
              <p>
                {runTotal} km this week · Longest{" "}
                {Math.max(0, ...runs.map((x) => x.km))} / {g.Running} km
              </p>
              <Bar
                value={pct(Math.max(0, ...runs.map((x) => x.km)), g.Running)}
              />
              {runs.length > 0 && (
                <p>
                  Fastest average pace{" "}
                  {pace(Math.min(...runs.map((x) => x.min / x.km)), 1)}
                </p>
              )}
            </section>
            <RunningDetails {...{ runs, date, d, g, runTotal }} />
            {chart("Running")}
            <button
              type="button"
              className="justify-self-start"
              onClick={() => go(10)}
            >
              Weekly mileage guidance <ArrowRight />
            </button>
            <section>
              <h2>Run history</h2>
              {runs.reverse().map((x, i) => (
                <div className="item" key={i}>
                  <button type="button" onClick={() => T(x.s)}>
                    {x.s}
                  </button>
                  {x.kind} · {x.km} km · {x.min} min · {pace(x.min, x.km)} ·{" "}
                  {round((x.km * 60) / x.min)} km/h · ~
                  {Math.round(x.weight * x.km)} kcal{" "}
                  {x.s === date &&
                    controls("runs", d.runs.length - 1 - i, () =>
                      run(d.runs.length - 1 - i),
                    )}
                </div>
              ))}
            </section>
          </>
        );
      case 7:
        return habitsPanel();
      case 8:
        return (
          <Progress
            key={date}
            {...{ d, v, g, date, today, go, saved: !!db.days[date] }}
          />
        );
      case 13:
        return (
          <>
            <Report
              {...{
                db,
                date,
                begin,
                finish,
                span,
                setSpan,
                from,
                setFrom,
                until,
                setUntil,
                go,
                lookup,
                validRange,
              }}
            />
            {validRange && chart()}
            {calendar("Discipline", (a) => (a ? stats(a).Discipline : 0))}
          </>
        );
      case 10:
        return transformation(false);
      case 9:
        return settings();
    }
  }
  function transformation(only = true) {
    return (
      <Hybrid
        only={only}
        {...{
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
        }}
      />
    );
  }
  return (
    <div
      className={
        "app " + (db.light ? "light " : "") + (collapsed ? "compact" : "")
      }
    >
      <aside>
        <div className="logo">
          <img alt="" src={import.meta.env.BASE_URL+"192.png"} />
          <b>
            AKHIL <em>OS</em>
          </b>
          <button
            type="button"
            title="Toggle sidebar"
            onClick={() => {
              collapse(!collapsed);
              localStorage.setItem("akhilSide", collapsed ? "0" : "1");
            }}
          >
            {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
          </button>
        </div>
        <nav>
          {navigation.map((i) => {
            const Icon = icons[i];
            return (
              <button
                type="button"
                key={i}
                title={pages[i]}
                className={group === i ? "chosen" : ""}
                onClick={() => go(i === 10 ? 3 : i)}
              >
                <Icon />
                <span>{pages[i]}</span>
              </button>
            );
          })}
        </nav>
        <button type="button" className="profile" onClick={() => go(9)}>
          <b className="avatar">{db.name[0].toUpperCase()}</b>
          <span>
            {db.name}
            <small>{user ? "Cloud account" : "Local profile"}</small>
          </span>
          <ChevronRight className="ml-auto" />
        </button>
      </aside>
      <div className="bottomNav">
        {navigation.map((i, j) => {
          const Icon = icons[i];
          return (
            <button
              type="button"
              key={i}
              aria-label={pages[i]}
              className={group === i ? "active" : ""}
              onClick={() => go(i === 10 ? 3 : i)}
            >
              <Icon />
              {
                [
                  "Home",
                  "Tasks",
                  "Exercises",
                  "Nutrition",
                  "Progress",
                  "Settings",
                ][j]
              }
            </button>
          );
        })}
      </div>
      <main>
        {page !== 0 && (
          <div className="top">
            <h2>{pages[group]}</h2>
            <div className="date">
              <button
                type="button"
                aria-label="Previous day"
                onClick={() => T(shift(date, -1))}
              >
                <ChevronLeft />
              </button>
              <div>
                <CalendarDays />
                {dt.toLocaleDateString("en-US", {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
                <input
                  aria-label="Journal date"
                  type="date"
                  value={date}
                  onChange={(e) => e.target.value && T(e.target.value)}
                />
              </div>
              <button
                type="button"
                aria-label="Next day"
                onClick={() => T(shift(date, 1))}
              >
                <ChevronRight />
              </button>
            </div>
            <div className="clock">
              <Clock3 />
              {clock.toLocaleTimeString("en-US", {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
                timeZone: zone,
              })}
              <small>IST</small>
            </div>
            <button
              type="button"
              className="bell"
              title="Reminders"
              onClick={() => M({ bell: true })}
            >
              <Bell />
            </button>
          </div>
        )}
        <div className="stack body" key={page}>
          {status && <p role="alert">{status}</p>}
          {date !== today && (
            <button
              type="button"
              className="primary justify-self-start"
              onClick={() => T(today)}
            >
              Return to today
            </button>
          )}
          {group === 10 && tabs([3, 6, 5, 10])}
          {group === 8 && tabs([8, 13, 7, 2, 12])}
          {page === 12 ? transformation() : content()}
        </div>
      </main>
      {(end > 0 || notice) && (
        <button
          type="button"
          className={"toast primary" + (end ? " restCountdown" : "")}
          aria-label={end ? "Cancel rest timer" : undefined}
          onClick={() => {
            E(0);
            N("");
          }}
        >
          {end ? (
            <div>
              Rest timer
              <strong role="timer">
                {timerDisplay(
                  Math.max(0, Math.ceil((end - Date.now()) / 1000)),
                )}
              </strong>
            </div>
          ) : (
            notice
          )}
          <X />
        </button>
      )}
      {(modal || recovery) && (
        <div className="overlay">
          {" "}
          {!recovery && (
            <button
              type="button"
              aria-label="Dismiss"
              className="dismiss"
              onClick={() => M(null)}
            />
          )}
          <section key={modal?.title} role="dialog" aria-modal="true">
            <header>
              <h2>
                {recovery ? "Account" : modal.bell ? "Reminders" : modal.title}
              </h2>
              <button
                type="button"
                title="Close"
                onClick={() => {
                  M(null);
                  reset();
                }}
              >
                <X />
              </button>
            </header>
            {recovery ? (
              <Account user={user} recovery close={reset} />
            ) : modal.quick ? (
              <div className="quick">
                {[
                  ["Task", () => task()],
                  ["Steps", () => log("Steps")],
                  ["Food", () => food("Snacks")],
                  ["Water", () => log("Water")],
                  ["Sleep", () => log("Sleep")],
                  ["Run", () => run()],
                  ["Workout", () => go(3)],
                  ["Measurements", () => go(2)],
                  ["Habits", () => go(7)],
                ].map(([label, fn]: any) => (
                  <button type="button" key={label} onClick={fn}>
                    <Plus />
                    {label}
                  </button>
                ))}
              </div>
            ) : modal.bell ? (
              <>
                <p>Task reminders are {db.notify ? "on" : "off"}.</p>
                {todo
                  .filter((x) => !x.done)
                  .map((x, i) => (
                    <p key={i}>
                      {time(x.time)} · {x.name}
                    </p>
                  ))}
                <button type="button" onClick={() => go(9)}>
                  Notification settings
                </button>
              </>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const data = Object.fromEntries(
                    new FormData(e.currentTarget),
                  );
                  const obj: any = {};
                  for (const [k, , , t] of modal.fields) {
                    const val = String(data[k]).trim();
                    if (!val && t !== "optional") {
                      alert("Please complete each field");
                      return;
                    }
                    obj[k] =
                      t === "number" || t === "optional"
                        ? val
                          ? +val
                          : undefined
                        : val;
                  }
                  modal.submit(obj);
                  M(null);
                }}
              >
                {modal.fields.map(([k, label, val, t, min, max, step], _i) => (
                  <label htmlFor={"entry-" + k} key={k}>
                    {label}
                    {Array.isArray(t) ? (
                      <select id={"entry-" + k} name={k} defaultValue={val}>
                        {t.map((o) => (
                          <option key={o} value={o}>
                            {o}
                            {label === "Food" ? " (" + catalog[o][0] + ")" : ""}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        id={"entry-" + k}
                        name={k}
                        maxLength={120}
                        defaultValue={val}
                        required={t !== "optional"}
                        type={t === "optional" ? "number" : t || "text"}
                        min={min ?? 0}
                        max={max}
                        step={
                          t === "time" || t === "date"
                            ? undefined
                            : step || 0.01
                        }
                      />
                    )}
                  </label>
                ))}
                <button type="submit" className="primary">
                  Save
                </button>
              </form>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<Root />);
if (import.meta.env.PROD && import.meta.env.MODE!=="android" && "serviceWorker" in navigator)
  navigator.serviceWorker.register(import.meta.env.BASE_URL+"sw.js");
