import { streamReply } from "./stream";
import { useEffect, useRef, useState } from "react";
import {
  Sparkles,
  Send,
  Trash2,
  Activity,
  Dumbbell,
  Footprints,
  Beef,
  Flame,
  Moon,
  Droplets,
} from "lucide-react";
import { done, scheduled, macros, rest, round, sum } from "./data";

const units = {
  Steps: "steps",
  Protein: "g",
  Calories: "kcal",
  Carbs: "g",
  Fat: "g",
  Fibre: "g",
  Sleep: "h",
  Water: "L",
  Creatine: "g",
  "Fish Oil": "capsules",
};
const fmt = (n) => n.toLocaleString("en-US");
const topics: Record<string, RegExp> = {
  Protein: /\b(prot(?:ei|ie)n|protein intake)\b/i,
  Steps: /\b(steps?|walking|walked)\b/i,
  Water: /\b(water|hydration)\b/i,
  Sleep: /\b(sleep|slept)\b/i,
  Calories: /\b(calories|kcal)\b/i,
  Carbs: /\bcarb(s|ohydrates?)?\b/i,
  Fat: /\bfats?\b/i,
  Fibre: /\bfib(er|re)\b/i,
  supplements: /creatine|fish oil|supplements/i,
  running: /\b(run|running|pace|jog)\b/i,
  tasks: /\btasks?\b/i,
  body: /\b(waist|measurements|body weight)\b/i,
  workout: /\b(workout|gym|exercises?|lifted)\b/i,
  score: /\b(discipline|score)\b/i,
  nutrition: /\b(macros|nutrition|meals?)\b/i,
};
function dailyData(d, v, g, saved) {
  const exercise = d.plan.ex,
    training = !rest(d) && exercise.some((x) => !x.recovery);
  const hasFood = d.menu.some((x) => x.done);
  const logged = (k) =>
    d.intake?.[k] != null ||
    d[k] != null ||
    (macros.includes(k) && hasFood) ||
    v[k] > 0;
  const left = (k) => Math.max(0, round(g[k] - v[k]));
  const amount = (k) => fmt(v[k]) + " " + units[k];
  const detail = (k) =>
    k +
    ": " +
    (logged(k) ? amount(k) + " of " + fmt(g[k]) + " " + units[k] : "no entry") +
    " · " +
    (left(k) ? fmt(left(k)) + " " + units[k] + " left" : "goal reached");
  const workout =
    d.plan.name +
    " · " +
    (d.complete
      ? "Complete"
      : done(exercise) || d.started || d.minutes
        ? done(exercise) + " of " + exercise.length + " done"
        : "Not logged");
  const score = v.Discipline + "% discipline";
  const contributions = [
    ...(training ? ["Workout " + (d.complete ? "100" : "0") + "%"] : []),
    ...["Protein", "Steps"].map(
      (k) => k + " " + round(Math.min(100, (v[k] * 100) / g[k])) + "%",
    ),
  ];
  const goals = [
    ...(training && !d.complete ? ["Workout not marked complete"] : []),
    ...["Protein", "Steps"].filter((k) => left(k)).map(detail),
  ];
  const minutes = sum(d.runs, "min");
  const seconds = Math.round((minutes * 60) / v.Running);
  const running = d.runs.length
    ? v.Running +
      " km in " +
      round(minutes) +
      " min · " +
      Math.floor(seconds / 60) +
      ":" +
      String(seconds % 60).padStart(2, "0") +
      " /km"
    : "No runs logged.";
  const tasks = scheduled(d);
  const facts = {
    summary:
      score +
      "\n" +
      workout +
      "\n" +
      detail("Steps") +
      "\n" +
      detail("Protein") +
      "\n" +
      running,
    score:
      score +
      ". Each of these counts equally.\n" +
      contributions.join(" · ") +
      (training
        ? ""
        : "\nRest or recovery day. Workout completion is excluded."),
    goals: goals.join("\n") || "All discipline goals reached.",
    workout:
      workout +
      (d.minutes ? " · " + d.minutes + " min" : "") +
      "\n" +
      exercise
        .map(
          (x) =>
            (x.done ? "✓ " : "• ") +
            x.name +
            (x.done && x.kg != null ? " · " + x.kg + " kg" : ""),
        )
        .join("\n"),
    running,
    tasks: tasks.length
      ? done(tasks) +
        " of " +
        tasks.length +
        " personal tasks complete.\n" +
        tasks
          .filter((x) => !x.done)
          .map((x) => x.name)
          .join(", ")
      : "No personal tasks saved.",
    nutrition:
      macros.map(detail).join("\n") +
      (hasFood
        ? "\nLogged foods: " +
          d.menu
            .filter((x) => x.done)
            .map((x) => x.name)
            .join(", ")
        : ""),
    supplements: ["Creatine", "Fish Oil"].map(detail).join("\n"),
    body:
      ["weight", "waist", "chest", "arms", "hips", "thigh"]
        .filter((k) => d[k])
        .map((k) => k + " " + d[k] + (k === "weight" ? " kg" : " cm"))
        .join("\n") || "No measurements saved for this day.",
    help: "Ask about the selected day’s score, goals, exercise, steps, runs, nutrition, sleep or tasks. I can read your log but can’t change it.",
  };
  function answer(question, topic, confidence, previous) {
    if (/\b(yesterday|tomorrow|week|month|year)\b/i.test(question))
      return "I can read one day at a time. Select the date above to ask about another day.";
    if (!saved)
      return "No entries saved for this day yet. Log a workout, steps or food first.";
    if (/\b(medical|pain|injury|diagnose|treatment)\b/i.test(question))
      return facts.help;
    if (
      /\b(100\s*%|what.*(left|missing|remaining|focus|improve|next))\b/i.test(
        question,
      ) &&
      !/protein|steps|carb|fat|fibre|water|sleep|calories|exercises|tasks/i.test(
        question,
      )
    )
      return facts.goals;
    if (/\b(score|discipline)\b/i.test(question)) return facts.score;
    const named = Object.keys(topics).filter((k) => topics[k].test(question));
    if (named.length) return named.map((k) => facts[k] ?? detail(k)).join("\n");
    if (
      previous &&
      /^(and )?(how much (more|left)|remaining|what about that)\??$/i.test(
        question.trim(),
      )
    )
      return detail(previous);
    if (confidence < 0.39) return facts.help;
    return facts[topic] ?? (units[topic] ? detail(topic) : facts.help);
  }
  return {
    workout,
    logged,
    answer,
    log: saved
      ? [
          score,
          training
            ? "Score averages workout completion, protein and steps."
            : "Score averages protein and steps.",
          workout,
          detail("Steps"),
          ...macros.map(detail),
          detail("Water"),
          detail("Sleep"),
          running,
          facts.supplements,
        ].join("\n")
      : "No entries saved.",
  };
}
export default function Progress({ d, v, g, saved, date, today, go }) {
  const [messages, setMessages] = useState<{ q: string; a: string }[]>([]);
  const [question, setQuestion] = useState(""),
    [busy, B] = useState(false),
    [offline, F] = useState(false);
  const worker = useRef<Worker | null>(null),
    timer = useRef(0),
    chat = useRef<HTMLDivElement>(null),
    lastTopic = useRef("");
  const { workout, logged, answer, log } = dailyData(d, v, g, saved);
  const [live, setLive] = useState(false),
    [available, setAvailable] = useState<boolean | null>(null);
  const request = useRef<AbortController | null>(null);
  useEffect(() => {
    const c = new AbortController();
    (["android", "pages"].includes(import.meta.env.MODE)
      ? Promise.resolve({ available: typeof WebAssembly !== "undefined" })
      : fetch("/api/chat", { signal: c.signal }).then((r) => r.json())
    )
      .then((data) => {
        if (!c.signal.aborted) {
          setAvailable(!!data.available);
          setLive(!!data.available);
        }
      })
      .catch(() => {
        if (!c.signal.aborted) setAvailable(false);
      });
    return () => {
      c.abort();
      request.current?.abort();
    };
  }, []);
  useEffect(
    () => () => {
      worker.current?.terminate();
      clearTimeout(timer.current);
    },
    [],
  );
  useEffect(() => {
    if (messages.length && chat.current)
      chat.current.scrollTop = chat.current.scrollHeight;
  }, [messages]);
  async function ask(text) {
    const q = text.trim();
    if (!q || busy) return;
    setQuestion("");
    B(true);
    setMessages((old) => [...old.slice(-19), { q, a: "" }]);
    if (live) {
      const metric = Object.keys(units).find((k) => topics[k]?.test(q));
      if (
        metric &&
        /\b(did I (log|eat|drink|consume|get|take|walk|have)|have I (logged|eaten|had|consumed)|my .+ (total|intake)|left today)\b/i.test(
          q,
        ) &&
        !/\b(why|suggest|recommend|yesterday|week)\b/i.test(q)
      ) {
        const a =
          /only the number/i.test(q) && logged(metric)
            ? String(v[metric])
            : answer(q, metric, 1, "");
        setMessages((old) => [...old.slice(0, -1), { q, a }]);
        B(false);
        return;
      }
      const c = new AbortController();
      request.current = c;
      let partial = "";
      const update = (a: string) => {
        partial = a;
        setMessages((old) => [...old.slice(0, -1), { q, a }]);
      };
      try {
        await streamReply(q, date + " · " + log, messages, c.signal, update);
      } catch (error) {
        update(
          partial +
            "\n" +
            (c.signal.aborted
              ? "Stopped."
              : error instanceof Error
                ? error.message
                : "Try again."),
        );
      } finally {
        request.current = null;
        B(false);
      }
      return;
    }
    function respond(result) {
      clearTimeout(timer.current);
      const { topic, best, error } = result;
      F(!!error);
      const a = answer(q, topic, best ?? 0, lastTopic.current);
      lastTopic.current =
        Object.keys(topics).find((k) => units[k] && topics[k].test(q)) ??
        (units[topic] ? topic : "");
      setMessages((old) => [...old.slice(0, -1), { q, a }]);
      B(false);
    }
    function fail() {
      worker.current?.terminate();
      worker.current = null;
      respond({ error: true });
    }
    try {
      worker.current ??= new Worker(
        import.meta.env.BASE_URL + "coach/worker.mjs",
        {
          type: "module",
        },
      );
      const engine = worker.current;
      engine.onmessage = (e) => (e.data.error ? fail() : respond(e.data));
      engine.onerror = fail;
      timer.current = window.setTimeout(fail, 25000);
      engine.postMessage(q);
    } catch {
      fail();
    }
  }
  const dayLabel = date === today ? "Today" : date;
  return (
    <div className="logCoach">
      <section>
        <header>
          <Activity />
          <h2>{dayLabel} · Saved data</h2>
        </header>
        {saved ? (
          <>
            <div className="dailyNumber">
              <strong>{v.Discipline}%</strong> Discipline score
            </div>
            {[
              [Dumbbell, "Workout", workout],
              [Footprints, "Steps"],
              [Beef, "Protein"],
              [Flame, "Calories"],
              [Activity, "Running", d.runs.length ? v.Running + " km" : "—"],
              [Droplets, "Water"],
              [Moon, "Sleep"],
            ].map(([Icon, k, val]: any) => (
              <div key={k} className="savedRow">
                <Icon />
                {k}
                <b>{val ?? (logged(k) ? fmt(v[k]) + " " + units[k] : "—")}</b>
              </div>
            ))}
            <details>
              <summary>More saved entries</summary>
              {["Carbs", "Fat", "Fibre", "Creatine", "Fish Oil"].map((k) => (
                <p key={k}>
                  {k} · {logged(k) ? v[k] + " " + units[k] : "—"}
                </p>
              ))}
              <p>
                Tasks · {done(scheduled(d))} / {scheduled(d).length} completed
              </p>
              {d.weight && <p>Weight · {d.weight} kg</p>}
            </details>
          </>
        ) : (
          <>
            <p>No entries saved for this day yet.</p>
            <button type="button" onClick={() => go(3)}>
              Log exercise
            </button>
            <button type="button" onClick={() => go(4)}>
              Log nutrition
            </button>
          </>
        )}
      </section>
      <section className="coachPanel">
        <header>
          <Sparkles />
          <h2>Progress AI</h2>
          {messages.length > 0 && (
            <button
              type="button"
              disabled={busy}
              title="Clear conversation"
              onClick={() => {
                setMessages([]);
                lastTopic.current = "";
              }}
            >
              <Trash2 />
            </button>
          )}
        </header>
        {available && (
          <div className="suggestions">
            {["Live chat", "Daily facts"].map((label, i) => (
              <button
                type="button"
                key={label}
                aria-pressed={live === (i === 0)}
                disabled={busy}
                onClick={() => {
                  if (live !== (i === 0)) {
                    setLive(i === 0);
                    setMessages([]);
                    lastTopic.current = "";
                  }
                }}
              >
                {label}
              </button>
            ))}
          </div>
        )}
        <small>
          {live
            ? "Local AI · Qwen 2.5"
            : offline
              ? "Basic answers · AI unavailable"
              : "On-device AI"}{" "}
          · {dayLabel}
        </small>
        <div className="chatLog" ref={chat} role="log" aria-live="polite">
          <div className="reply">
            {live
              ? "Ask me anything. I can also use your saved fitness totals for " +
                dayLabel.toLowerCase() +
                "."
              : "Ask about saved numbers, workouts or goals for " +
                dayLabel.toLowerCase() +
                "."}
          </div>
          {messages.map(({ q, a }, i) => (
            <div key={i}>
              <div className="asked">{q}</div>
              <div className="reply">
                {a || (live ? "Thinking…" : "Checking your day…")}
              </div>
            </div>
          ))}
        </div>
        <div className="suggestions">
          {(live
            ? ["Summarize my day", "Suggest a snack", "Give me a pep talk"]
            : ["What’s left?", "Explain my score", "How much protein?"]
          ).map((q) => (
            <button
              key={q}
              type="button"
              disabled={busy}
              onClick={() => ask(q)}
            >
              {q}
            </button>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            ask(question);
          }}
        >
          <input
            aria-label="Ask Progress AI"
            placeholder={
              live ? "Message Progress AI…" : "Ask about your progress…"
            }
            disabled={available === null}
            value={question}
            maxLength={live ? 1000 : 350}
            onChange={(e) => setQuestion(e.target.value)}
          />
          {live && busy ? (
            <button
              type="button"
              className="primary"
              onClick={() => request.current?.abort()}
            >
              Stop
            </button>
          ) : (
            <button
              type="submit"
              className="primary"
              aria-label="Send question"
              disabled={busy || !question.trim()}
            >
              <Send />
            </button>
          )}
        </form>
        <small>
          {live
            ? import.meta.env.MODE === "pages"
              ? "Live chat downloads a 398 MB model on first use. Daily facts uses 34 MB. Your chat stays on this device."
              : "Runs on this device · No web access · Check numbers in Daily facts."
            : available === false
              ? "Daily facts only. Start the local AI server for live chat."
              : "On-device answers · First use loads 34 MB."}{" "}
          Switching modes clears the chat.
        </small>
      </section>
    </div>
  );
}
