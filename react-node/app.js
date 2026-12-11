// React 18 UI (UMD build, no bundler) talking to the Node API in server.mjs.
// Written with React.createElement so the sample runs from a static file.
const { useEffect, useState, useCallback } = React;
const h = React.createElement;
const API = "http://localhost:4173";

async function api(path, options = {}) {
  const res = await fetch(API + path, { headers: { "Content-Type": "application/json" }, ...options });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? res.statusText);
  return data;
}

function App() {
  const [tasks, setTasks] = useState([]);
  const [summary, setSummary] = useState(null);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const data = await api(`/api/tasks?q=${encodeURIComponent(query)}&status=${status}`);
      setTasks(data.tasks);
      setSummary(data.summary);
      setError("");
    } catch (e) {
      setError(`API unreachable (${e.message}). Start it with: node server.mjs`);
    }
  }, [query, status]);

  useEffect(() => { load(); }, [load]);

  const add = async (ev) => {
    ev.preventDefault();
    if (!title.trim()) return;
    await api("/api/tasks", { method: "POST", body: JSON.stringify({ title }) });
    setTitle("");
    load();
  };

  const move = async (id, next) => {
    await api(`/api/tasks/${id}/move`, { method: "POST", body: JSON.stringify({ status: next }) });
    load();
  };

  return h("main", { className: "board" },
    h("h1", null, "Task Board — React + Node sample"),
    summary && h("p", { className: "summary" },
      `${summary.done}/${summary.total} done (${summary.completion}%) · ${summary.doing} in progress · ${summary.todo} to do`),
    error && h("p", { className: "error", role: "alert" }, error),
    h("form", { onSubmit: add, className: "add" },
      h("input", { value: title, onChange: (e) => setTitle(e.target.value), placeholder: "New task title", "aria-label": "New task title" }),
      h("button", { type: "submit" }, "Add task")),
    h("div", { className: "filters" },
      h("input", { value: query, onChange: (e) => setQuery(e.target.value), placeholder: "Search…", "aria-label": "Search tasks" }),
      h("select", { value: status, onChange: (e) => setStatus(e.target.value), "aria-label": "Filter by status" },
        ["all", "todo", "doing", "done"].map((s) => h("option", { key: s, value: s }, s)))),
    h("ul", { className: "tasks" },
      tasks.map((t) => h("li", { key: t.id, className: `task ${t.status}` },
        h("span", { className: "title" }, t.title),
        h("span", { className: "badge" }, t.status),
        ["todo", "doing", "done"].filter((s) => s !== t.status).map((s) =>
          h("button", { key: s, onClick: () => move(t.id, s) }, `→ ${s}`))))));
}

ReactDOM.createRoot(document.getElementById("root")).render(h(App));
