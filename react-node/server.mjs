// Zero-dependency Node.js REST API for the task board sample.
// Run: node server.mjs  (PORT env optional, default 4173)
import { createServer } from "node:http";
import { createTask, moveTask, filterTasks, summarize } from "./lib.mjs";

let tasks = [
  { id: "t-seed-1", title: "Ship the portfolio sample", status: "doing", createdAt: 1 },
  { id: "t-seed-2", title: "Write the README", status: "todo", createdAt: 2 },
];

function send(res, code, body) {
  const json = JSON.stringify(body);
  res.writeHead(code, { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(json) });
  res.end(json);
}

async function readJson(req) {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const text = Buffer.concat(chunks).toString("utf8");
  return text ? JSON.parse(text) : {};
}

export const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://localhost");
    if (req.method === "GET" && url.pathname === "/api/health") return send(res, 200, { ok: true });
    if (req.method === "GET" && url.pathname === "/api/tasks") {
      const list = filterTasks(tasks, url.searchParams.get("q") ?? "", url.searchParams.get("status") ?? "all");
      return send(res, 200, { tasks: list, summary: summarize(tasks) });
    }
    if (req.method === "POST" && url.pathname === "/api/tasks") {
      const { title } = await readJson(req);
      const task = createTask(title);
      tasks = [task, ...tasks];
      return send(res, 201, { task });
    }
    const move = url.pathname.match(/^\/api\/tasks\/([^/]+)\/move$/);
    if (req.method === "POST" && move) {
      const { status } = await readJson(req);
      if (!tasks.some((t) => t.id === move[1])) return send(res, 404, { error: "task not found" });
      tasks = moveTask(tasks, move[1], status);
      return send(res, 200, { task: tasks.find((t) => t.id === move[1]) });
    }
    return send(res, 404, { error: "not found" });
  } catch (err) {
    return send(res, 400, { error: String(err.message ?? err) });
  }
});

if (import.meta.url === `file://${process.argv[1]}`) {
  const port = Number(process.env.PORT ?? 4173);
  server.listen(port, () => console.log(`task-board API on http://localhost:${port}`));
}
