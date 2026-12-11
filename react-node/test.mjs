import { test } from "node:test";
import assert from "node:assert/strict";
import { createTask, moveTask, filterTasks, summarize } from "./lib.mjs";
import { server } from "./server.mjs";

test("createTask trims and defaults to todo", () => {
  const t = createTask("  Ship it  ", 42);
  assert.equal(t.title, "Ship it");
  assert.equal(t.status, "todo");
  assert.throws(() => createTask("   "), /title is required/);
});

test("moveTask changes only the target and validates status", () => {
  const list = [{ id: "a", title: "A", status: "todo" }, { id: "b", title: "B", status: "todo" }];
  const next = moveTask(list, "a", "done");
  assert.equal(next[0].status, "done");
  assert.equal(next[1].status, "todo");
  assert.throws(() => moveTask(list, "a", "nope"), /unknown status/);
});

test("filterTasks matches query and status", () => {
  const list = [
    { id: "1", title: "Write docs", status: "todo" },
    { id: "2", title: "Write tests", status: "done" },
    { id: "3", title: "Ship", status: "done" },
  ];
  assert.equal(filterTasks(list, "write").length, 2);
  assert.equal(filterTasks(list, "", "done").length, 2);
  assert.equal(filterTasks(list, "write", "done").length, 1);
});

test("summarize counts and completion", () => {
  const s = summarize([{ status: "done" }, { status: "todo" }, { status: "doing" }, { status: "done" }]);
  assert.deepEqual(s, { total: 4, todo: 1, doing: 1, done: 2, completion: 50 });
});

test("API: health, create, list, move, 404", async () => {
  await new Promise((r) => server.listen(0, r));
  const base = `http://localhost:${server.address().port}`;
  try {
    const health = await (await fetch(`${base}/api/health`)).json();
    assert.equal(health.ok, true);

    const created = await fetch(`${base}/api/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "From the test" }),
    });
    assert.equal(created.status, 201);
    const { task } = await created.json();

    const list = await (await fetch(`${base}/api/tasks?q=From%20the%20test`)).json();
    assert.equal(list.tasks.length, 1);

    const moved = await fetch(`${base}/api/tasks/${task.id}/move`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "done" }),
    });
    assert.equal((await moved.json()).task.status, "done");

    const missing = await fetch(`${base}/api/tasks/nope/move`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "done" }),
    });
    assert.equal(missing.status, 404);
  } finally {
    server.close();
  }
});
