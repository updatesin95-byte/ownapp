import { shift, round, sum, gymDay } from "./data";
const local = (s) => new Date(s + "T12:00");
const startWeek = (s) => shift(s, -((local(s).getDay() + 6) % 7));
export function Report({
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
}) {
  const keys = Object.keys(lookup).sort(),
    select = (a, b) =>
      keys.filter((x) => x >= a && x <= b).map((x) => lookup[x]),
    rows = select(begin, finish);
  const month = finish.slice(0, 7) + "-01",
    prior = shift(month, -1);
  const lifts = rows.flatMap((x) =>
    db.days[x.s].plan.ex.filter((y) => y.done && y.kg != null),
  );
  function summary(a) {
    return a.length
      ? round(sum(a, "Discipline") / a.length) +
          "% discipline · " +
          sum(a, "Steps").toLocaleString("en-US") +
          " steps · " +
          round(sum(a, "Running")) +
          " km · " +
          a.filter((x) => gymDay(db.days[x.s])).length +
          " gym days"
      : "No records";
  }
  return (
    <>
      <section>
        <div className="tabs filters">
          {["1", "7", "30", "90", "365", "custom"].map((t, i) => (
            <button
              type="button"
              key={t}
              className={span === t ? "active" : ""}
              onClick={() => setSpan(t)}
            >
              {
                [
                  "Today",
                  "Last 7 days",
                  "Last 30 days",
                  "Last 90 days",
                  "Last year",
                  "Custom",
                ][i]
              }
            </button>
          ))}
        </div>
        {span === "custom" && (
          <div className="row flex-wrap">
            <label>
              From
              <input
                type="date"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
              />
            </label>
            <label>
              To
              <input
                type="date"
                value={until}
                onChange={(e) => setUntil(e.target.value)}
              />
            </label>
          </div>
        )}
        {validRange ? (
          <>
            <p>
              {begin} – {finish} · {rows.length} recorded days
            </p>
            <h3>{summary(rows)}</h3>
            <details>
              <summary>Weekly summaries & monthly comparison</summary>
              {[...new Set(rows.map((x) => startWeek(x.s)))].map((s) => (
                <p key={s}>
                  Week of {s} ·{" "}
                  {summary(rows.filter((x) => startWeek(x.s) === s))}
                </p>
              ))}
              <p>
                {month.slice(0, 7)} to date · {summary(select(month, finish))}
              </p>
              <p>
                {prior.slice(0, 7)} ·{" "}
                {summary(select(prior.slice(0, 7) + "-01", prior))}
              </p>
            </details>
            <details>
              <summary>Strength records & change</summary>
              {!lifts.length && <p>No lifts recorded.</p>}
              {[...new Set<string>(lifts.map((x) => x.name))].map((n) => {
                const a = lifts.filter((x) => x.name === n).map((x) => x.kg);
                return (
                  <p key={n}>
                    {n} · Best {Math.max(...a)} kg · Change{" "}
                    {round(a.at(-1) - a[0])} kg
                  </p>
                );
              })}
            </details>
            <p>
              Workout completion, protein and steps count equally. Protein and
              steps earn partial credit up to their daily goals. On rest and
              recovery days, only protein and steps count. Personal tasks and
              habits never affect your score.
            </p>
          </>
        ) : (
          <p role="alert">Select an end date on or after the start date.</p>
        )}
      </section>
    </>
  );
}
