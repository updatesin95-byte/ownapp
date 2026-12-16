import assert from "node:assert/strict";
import { day, initial, stats } from "./data.ts";
const monday = day(initial, "2026-12-14");
const score = (d) => stats(d).Discipline;
const personal = {
  ...monday,
  tasks: [{ name: "Read", done: true, personal: true }],
  habits: monday.habits.map((t) => ({ ...t, done: true })),
  Water: 3,
  Sleep: 8,
};
assert.equal(score(personal), 0);
assert.equal(score({ ...personal, complete: true }), 33);
const entry = {
  ...personal,
  Steps: 6000,
  menu: [{ name: "Test", qty: 100, values: ["g", 0, 65, 0, 0, 0], done: true }],
};
assert.equal(score(entry), 33);
assert.equal(score({ ...entry, complete: true }), 67);
const full = { ...entry, Steps: 12000, goals: { ...entry.goals, Protein: 65 } };
assert.equal(score(full), 67);
assert.equal(score({ ...full, complete: true }), 100);
assert.equal(score({ ...full, complete: true, Steps: 11999 }), 99);
assert.equal(score({ ...full, Steps: 99999 }), 67);
for (const date of ["2026-12-19", "2026-12-20"]) {
  const plan = day(initial, date).plan;
  assert.equal(score({ ...full, plan }), 100);
  assert.equal(score({ ...full, plan, Steps: 0 }), 50);
}
console.log("Discipline and personal task checks passed");
const preset = {
  name: "Wake up",
  time: "06:30",
  priority: "Normal",
  repeat: "Daily",
  done: true,
};
const custom = { ...preset, personal: true };
const earlier = {
  ...monday,
  tasks: [preset, custom, { ...preset, name: "Read" }],
};
const archive = {
  ...initial,
  days: { "2099-02-02": earlier, "2000-01-01": earlier },
  templates: { "2000-01-01": { tasks: earlier.tasks } },
};
const filtered = day(archive, "2099-02-02");
assert.deepEqual(
  filtered.tasks.map((t) => t.name),
  ["Wake up", "Read"],
);
assert.equal(filtered.tasks[0].personal, true);
assert.equal(day(archive, "2099-02-03").tasks.length, 2);
assert.equal(day(archive, "2000-01-01").tasks.length, 3);
assert.equal(score(filtered), score(earlier));
assert.equal(score({ ...filtered, tasks: [] }), score(filtered));
