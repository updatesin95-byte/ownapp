import * as ort from "./ort.wasm.min.mjs";
import { encoder } from "./encode.mjs";
ort.env.wasm.numThreads = 1;
ort.env.wasm.wasmPaths = new URL(".", import.meta.url).href;
const ready = Promise.all([
  ort.InferenceSession.create(new URL("encoder.onnx", import.meta.url).href, {
    executionProviders: ["wasm"],
  }),
  fetch("./vocab.txt").then((r) => r.text()),
  fetch("./examples.json").then((r) => r.json()),
]);
self.onmessage = async ({ data }) => {
  try {
    const [session, vocab, examples] = await ready;
    const query = await encoder(ort, session, vocab)(data);
    let best = 0,
      topic = "help";
    for (const [label, vec] of examples) {
      const similarity = query.reduce((s, x, i) => s + x * vec[i], 0) / 10000;
      if (similarity > best) {
        best = similarity;
        topic = label;
      }
    }
    self.postMessage({ topic, best });
  } catch {
    self.postMessage({ error: true });
  }
};
