export async function streamReply(q, log, history, signal, update) {
  if (["android", "pages"].includes(import.meta.env.MODE)) {
    const { mobileReply } = await import("./mobile");
    return mobileReply(q, log, history, signal, update);
  }
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      q,
      log,
      history: history
        .slice(-4)
        .map(({ q, a }) => ({ q: q.slice(0, 500), a: a.slice(0, 700) })),
    }),
    signal,
  });
  if (response.status === 429)
    throw Error("The model is busy. Try again in a moment.");
  if (!response.ok || !response.body)
    throw Error("Local AI unavailable. Try Daily facts.");
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "",
    answer = "";
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += value;
    const lines = buffer.split("\n");
    buffer = lines.pop()!;
    for (const line of lines) {
      const event = JSON.parse(line);
      if (event.done && answer.trim()) return;
      if (event.error) throw Error("Generation interrupted. Please retry.");
      if (event.token) {
        answer += event.token;
        update(answer);
      }
    }
  }
  throw Error("Incomplete reply. Please retry.");
}
