// Shared task-board logic used by both the Node API and the React UI.
// Pure functions only, so the same code is unit-testable in Node.

export const STATUSES = ["todo", "doing", "done"];

export function createTask(title, now = Date.now()) {
  const clean = String(title ?? "").trim();
  if (!clean) throw new Error("title is required");
  return { id: `t-${now}-${Math.random().toString(36).slice(2, 8)}`, title: clean, status: "todo", createdAt: now };
}

export function moveTask(tasks, id, status) {
  if (!STATUSES.includes(status)) throw new Error(`unknown status: ${status}`);
  return tasks.map((t) => (t.id === id ? { ...t, status } : t));
}

export function filterTasks(tasks, query = "", status = "all") {
  const q = query.trim().toLowerCase();
  return tasks.filter(
    (t) => (status === "all" || t.status === status) && (!q || t.title.toLowerCase().includes(q)),
  );
}

export function summarize(tasks) {
  const by = { todo: 0, doing: 0, done: 0 };
  for (const t of tasks) by[t.status] = (by[t.status] ?? 0) + 1;
  return { total: tasks.length, ...by, completion: tasks.length ? Math.round((by.done / tasks.length) * 100) : 0 };
}
