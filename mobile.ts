import { Wllama } from "@wllama/wllama";
import wasm from "@wllama/wllama/esm/wasm/wllama.wasm?url";
let loading: Promise<Wllama> | undefined;
let release: number;
async function load() {
  const ai = new Wllama(
    { default: new URL(wasm, location.href).href },
    { suppressNativeLog: true },
  );
  try {
    const result = await fetch(import.meta.env.BASE_URL + "mobile.gguf", {
      cache: "force-cache",
    });
    if (!result.ok) throw Error("Missing AI model");
    await ai.loadModel([await result.blob()], {
      n_ctx: 2048,
      n_threads: 1,
      n_batch: 128,
    });
    return ai;
  } catch (e) {
    await ai.exit().catch(() => {});
    throw e;
  }
}
export async function mobileReply(q, log, history, signal, update) {
  clearTimeout(release);
  if (!loading) update("Starting on-device AI…");
  loading ??= load().catch((e) => {
    loading = undefined;
    throw e;
  });
  let text = "";
  try {
    const ai = await loading;
    signal.throwIfAborted();
    update("Thinking…");
    const needsLog = /\b(my|today|goal[s]?|score|logged|left|remaining|progress|workout|nutrition|steps|protein|calories|summary|day)\b/i.test(q);
    await ai.createChatCompletion({
      messages: [
        {
          role: "system",
          content:
            "Give short helpful answers. You cannot change entries or browse the web." +
            (needsLog ? "\nFitness log: " + log.slice(0, 850) : ""),
        },
        ...history.slice(-2).flatMap((t) => [
          { role: "user", content: t.q.slice(0, 240) },
          { role: "assistant", content: t.a.slice(0, 400) },
        ]),
        { role: "user", content: q },
      ],
      max_tokens: /\b(in digits|only the number|one digit)\b/i.test(q) ? 16 : 180,
      temperature: 0.35,
      stream: true,
      abortSignal: signal,
      onData(chunk) {
        const token = chunk.choices[0]?.delta.content;
        if (token) {
          text += token;
          update(text);
        }
      },
    });
    signal.throwIfAborted();
    if (!text.trim()) throw Error("Empty response");
  } catch (e) {
    console.warn(e);
    if (signal.aborted) update(text);
    throw Error(
      "Unable to run live chat. Try Daily facts or update Android System WebView.",
    );
  } finally {
    release = window.setTimeout(() => {
      const prev = loading;
      loading = undefined;
      void prev?.then((ai) => ai.exit());
    }, 90000);
  }
}
