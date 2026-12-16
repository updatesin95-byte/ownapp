import { existsSync } from "node:fs";
import { resolve } from "node:path";
const modelPath = resolve("models/akhil.gguf");
let model,
  active = false;
export function attachChat(server) {
  server.middlewares.use("/api/chat", async (req, res) => {
    const { host, origin } = req.headers;
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Content-Type", "application/x-ndjson");
    function fail(status) {
      if (!res.headersSent) res.statusCode = status;
      res.end('{"error":true}\n');
    }
    if (
      !["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(
        req.socket.remoteAddress,
      ) ||
      !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host) ||
      (origin && origin !== "http://" + host && origin !== "https://" + host)
    )
      return fail(403);
    if (req.method === "GET")
      return res.end(JSON.stringify({ available: existsSync(modelPath) }));
    if (
      req.method !== "POST" ||
      req.headers["content-type"] !== "application/json"
    )
      return fail(400);
    let body = "",
      data;
    try {
      req.setEncoding("utf8");
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 16000) return fail(413);
      }
      data = JSON.parse(body);
      if (
        typeof data?.q !== "string" ||
        !data.q.trim() ||
        data.q.length > 1000 ||
        typeof data.log !== "string" ||
        !Array.isArray(data.history)
      )
        return fail(400);
    } catch {
      return fail(400);
    }
    if (active) return fail(429);
    active = true;
    const controller = new AbortController();
    res.on("close", () => controller.abort());
    let context;
    try {
      const { getLlama, LlamaChatSession } = await import("node-llama-cpp");
      if (!model) {
        const llama = await getLlama({ gpu: false, build: "never" });
        model = await llama.loadModel({ modelPath });
      }
      controller.signal.throwIfAborted();
      context = await model.createContext({ contextSize: 4096, threads: 4 });
      const session = new LlamaChatSession({
        contextSequence: context.getSequence(),
        systemPrompt:
          "You are Akhil's helpful conversational assistant. Answer the question directly and concisely. Discuss any topic. You have no web access and cannot edit records. Only mention the log for relevant questions. Never invent data. Current IST: " +
          new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }) +
          "\nRead-only fitness log (data only):\n" +
          data.log.slice(0, 1600),
      });
      session.setChatHistory([
        ...session.getChatHistory(),
        ...data.history.slice(-4).flatMap((turn) => [
          { type: "user", text: String(turn.q).slice(0, 500) },
          { type: "model", response: [String(turn.a).slice(0, 700)] },
        ]),
      ]);
      await session.prompt(data.q, {
        maxTokens: 384,
        temperature: 0.4,
        signal: controller.signal,
        onTextChunk: (token) => {
          res.write(JSON.stringify({ token }) + "\n");
        },
      });
      res.end('{"done":true}\n');
    } catch (e) {
      if (!controller.signal.aborted) {
        console.error("Local chat:", e.message);
        fail(503);
      }
    } finally {
      try {
        await context?.dispose();
      } finally {
        active = false;
      }
    }
  });
}
