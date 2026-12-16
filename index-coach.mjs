import * as ort from "onnxruntime-web";
import fs from "node:fs";
import { encoder } from "./public/coach/encode.mjs";
const topics = {
  summary: [
    "How did I do today?",
    "Give me a summary of my saved progress",
    "Review my day",
  ],
  score: [
    "Why is my discipline score low?",
    "Explain the percentage on my dashboard",
    "How is my score calculated?",
  ],
  goals: [
    "What's left for today?",
    "How can I get to 100 percent?",
    "Which goals have I missed?",
    "What should I focus on next?",
  ],
  Steps: [
    "How many steps have I walked?",
    "Did I reach my daily step target?",
    "How far did I walk today?",
  ],
  Protein: ["How much protein do I need?", "Did I eat enough protein?"],
  Calories: ["How many calories have I eaten?", "How many kcal are left?"],
  Carbs: ["How many carbs did I have?", "What is my carbohydrate intake?"],
  Fat: ["How many grams of fat have I eaten?"],
  Fibre: ["Tell me about my fiber intake", "How much fibre is left?"],
  Water: [
    "Am I drinking enough water?",
    "How hydrated am I?",
    "How much fluid have I consumed?",
  ],
  Sleep: ["How long did I sleep?", "Have I had enough rest last night?"],
  supplements: [
    "Did I take my creatine or fish oil?",
    "What supplements did I take?",
  ],
  nutrition: [
    "What did I eat today?",
    "Show my macros and nutrition",
    "What meals did I log?",
  ],
  workout: [
    "Did I finish my workout?",
    "Which exercises are left?",
    "What did I lift in the gym?",
    "Show my training session",
  ],
  running: [
    "How fast did I run?",
    "Running distance and average pace",
    "How many kilometers did I jog?",
  ],
  tasks: ["What tasks are pending?", "Show my personal checklist"],
  body: ["What is my body weight?", "Show measurements like chest and waist"],
  help: ["What can you do?", "Hello", "Help me use this app"],
};
ort.env.wasm.numThreads = 1;
const dir = "public/coach/";
const model = await ort.InferenceSession.create(
  fs.readFileSync(dir + "encoder.onnx"),
);
const embed = encoder(ort, model, fs.readFileSync(dir + "vocab.txt", "utf8"));
const examples = [];
for (const [topic, questions] of Object.entries(topics))
  for (const q of questions)
    examples.push([
      topic,
      Array.from(await embed(q), (x) => Math.round(x * 10000)),
    ]);
fs.writeFileSync(dir + "examples.json", JSON.stringify(examples));
await model.release();
