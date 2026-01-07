import { useEffect, useState } from "react";
import { clearCompleted, deleteTask, fetchTasks, toggleTaskCompletion, updateTask } from "../api";
import { CalendarDaysIcon, CheckIcon, PencilIcon, TrashIcon } from "@heroicons/react/24/outline";
import { FILTERS, PRIORITIES, allTags, countFilters, dayOf, nearDay, postpone, toChecklist, todayString, visibleTasks, weekText } from "../taskView";

const BADGES = {
  high: "bg-red-600 text-white",
  medium: "bg-yellow-300 text-gray-900",
  low: "bg-gray-300 text-gray-900",
};

const formatDay = (day) =>
  new Date(`${day}T12:00:00`).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

const TaskList = ({ refresh }) => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [view, setView] = useState({ filter: "All", search: "", sort: "newest" });
  const [editing, setEditing] = useState(null); // a copy of the task while it is being edited

  useEffect(() => {
    loadTasks();
  }, [refresh]);

  const loadTasks = async () => {
    try {
      setTasks(await fetchTasks());
      setError("");
    } catch {
      setError("Could not load tasks. Check that the server is running.");
    }
    setLoading(false);
  };

  // Runs a request, then applies its result to the list
  const run = async (request, apply, message) => {
    try {
      const result = await request();
      setTasks((old) => apply(old, result));
      setError("");
      return true;
    } catch (err) {
      setError(err.response?.data?.message || message);
      return false;
    }
  };

  const replace = (old, updated) => old.map((task) => (task._id === updated._id ? updated : task));

  const handleToggleComplete = (id) => run(() => toggleTaskCompletion(id), replace, "Could not update the task.");

  const handleDelete = (id) =>
    run(() => deleteTask(id), (old) => old.filter((task) => task._id !== id), "Could not delete the task.");

  const handleClear = () => {
    if (!window.confirm("Delete all finished tasks?")) return;
    run(clearCompleted, (old) => old.filter((task) => !task.completed), "Could not clear finished tasks.");
  };

  const [copied, setCopied] = useState("Copy as checklist");
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(toChecklist(shown));
      setCopied("Copied");
    } catch {
      setCopied("Copying was not allowed");
    }
    setTimeout(() => setCopied("Copy as checklist"), 2000);
  };

  const handlePostpone = (task) =>
    run(
      () => updateTask(task._id, { title: task.title, priority: task.priority || "medium", dueDate: postpone(dayOf(task)) }),
      replace,
      "Could not move the task."
    );

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    const { _id, title, priority, dueDate } = editing;
    const saved = await run(
      () => updateTask(_id, { title: title.trim(), priority, dueDate }),
      replace,
      "Could not update the task."
    );
    if (saved) setEditing(null);
  };

  const today = todayString();
  const shown = visibleTasks(tasks, view, today);
  const counts = countFilters(tasks, today);
  const done = tasks.filter((task) => task.completed).length;
  const percent = tasks.length ? Math.round((done / tasks.length) * 100) : 0;

  return (
    <div>
      <h2 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">Your Tasks</h2>

      {tasks.length > 0 && (
        <>
          <div className="mb-3 text-sm text-gray-600 dark:text-gray-300">
            <div className="flex justify-between mb-1">
              <span>
                {done} of {tasks.length} done
                {weekText(tasks, today) && `, ${weekText(tasks, today)}`}
              </span>
              {done > 0 && (
                <button onClick={handleClear} className="underline">
                  Clear finished
                </button>
              )}
            </div>
            <div className="h-2 rounded-full bg-gray-200 dark:bg-gray-700">
              <div className="h-2 rounded-full bg-green-500 transition-all" style={{ width: `${percent}%` }} />
            </div>
          </div>

          <div className="flex gap-2 mb-3">
            <input
              type="search"
              value={view.search}
              onChange={(e) => setView({ ...view, search: e.target.value })}
              placeholder="Search tasks"
              aria-label="Search tasks"
              className="field grow min-w-0"
            />
            <select
              value={view.sort}
              onChange={(e) => setView({ ...view, sort: e.target.value })}
              aria-label="Sort by"
              className="field"
            >
              <option value="newest">Newest</option>
              <option value="due">Due date</option>
              <option value="priority">Priority</option>
              <option value="title">Title</option>
            </select>
          </div>

          {allTags(tasks).length > 0 && (
            <select
              value={view.tag ?? ""}
              onChange={(e) => setView({ ...view, tag: e.target.value })}
              aria-label="Tag"
              className="field mb-3"
            >
              <option value="">All tags</option>
              {allTags(tasks).map((tag) => (
                <option key={tag} value={tag}>
                  #{tag}
                </option>
              ))}
            </select>
          )}

          <div className="flex flex-wrap gap-2 mb-3">
            {Object.keys(FILTERS).map((name) => (
              <button
                key={name}
                onClick={() => setView({ ...view, filter: name })}
                className={`px-3 py-1 rounded-full text-sm ${
                  view.filter === name
                    ? "bg-blue-500 text-white"
                    : "bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-200"
                }`}
              >
                {name} ({counts[name]})
              </button>
            ))}
          </div>
        </>
      )}

      {shown.length > 0 && (
        <button onClick={handleCopy} className="mb-3 text-sm underline">
          {copied}
        </button>
      )}

      {error && (
        <p role="alert" className="text-red-500 text-sm mb-3">
          {error}{" "}
          <button onClick={loadTasks} className="underline">
            Reload
          </button>
        </p>
      )}

      {shown.length === 0 && !error && (
        <p className="text-gray-500 text-center">
          {loading ? "Loading tasks..." : tasks.length === 0 ? "No tasks yet. Start adding some!" : "Nothing here."}
        </p>
      )}

      <div className="space-y-3">
        {shown.map((task) => (
          <div
            key={task._id}
            className={`flex items-center justify-between gap-2 p-3 bg-gray-200 dark:bg-gray-700 rounded-lg shadow-sm transition ${
              task.completed ? "opacity-50" : ""
            }`}
          >
            {editing?._id === task._id ? (
              <form
                onSubmit={handleSaveEdit}
                onKeyDown={(e) => e.key === "Escape" && setEditing(null)}
                className="flex grow flex-wrap gap-2"
              >
                <input
                  autoFocus
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  aria-label="Task title"
                  className="field w-full"
                />
                <select
                  value={editing.priority}
                  onChange={(e) => setEditing({ ...editing, priority: e.target.value })}
                  aria-label="Task priority"
                  className="field"
                >
                  {PRIORITIES.map((name) => (
                    <option key={name}>{name}</option>
                  ))}
                </select>
                <input
                  type="date"
                  value={editing.dueDate}
                  onChange={(e) => setEditing({ ...editing, dueDate: e.target.value })}
                  aria-label="Task due date"
                  className="field"
                />
                <button type="submit" className="text-blue-600 dark:text-blue-300 font-medium">
                  Save
                </button>
                <button type="button" onClick={() => setEditing(null)}>
                  Cancel
                </button>
              </form>
            ) : (
              <div className="min-w-0 cursor-pointer" onClick={() => handleToggleComplete(task._id)}>
                <span className={`break-words ${task.completed ? "line-through" : ""}`}>{task.title}</span>
                <div className="flex flex-wrap gap-2 mt-1 text-xs">
                  <span className={`px-2 rounded-full ${BADGES[task.priority || "medium"]}`}>
                    {task.priority || "medium"}
                  </span>
                  {task.dueDate && (
                    <span className={FILTERS.Overdue(task, today) ? "text-red-600 dark:text-red-300 font-semibold" : ""}>
                      {FILTERS.Overdue(task, today) ? "Overdue: " : "Due "}
                      {nearDay(dayOf(task), today) || formatDay(dayOf(task))}
                    </span>
                  )}
                </div>
              </div>
            )}

            <div className="flex items-center space-x-2">
              {task.dueDate && !task.completed && (
                <button
                  aria-label={`Move ${task.title} to the next day`}
                  title="Move to the next day"
                  className="bg-gray-500 hover:bg-gray-600 text-white p-2 rounded-lg transition"
                  onClick={() => handlePostpone(task)}
                >
                  <CalendarDaysIcon className="w-5 h-5" />
                </button>
              )}
              <button
                aria-label={`Edit ${task.title}`}
                className="bg-blue-500 hover:bg-blue-600 text-white p-2 rounded-lg transition"
                onClick={() =>
                  setEditing({ _id: task._id, title: task.title, priority: task.priority || "medium", dueDate: dayOf(task) })
                }
              >
                <PencilIcon className="w-5 h-5" />
              </button>

              <button
                aria-label={`Mark ${task.title} as ${task.completed ? "not done" : "done"}`}
                className={`p-2 rounded-lg transition text-white ${
                  task.completed ? "bg-gray-400" : "bg-green-500 hover:bg-green-600"
                }`}
                onClick={() => handleToggleComplete(task._id)}
              >
                <CheckIcon className="w-5 h-5" />
              </button>

              <button
                aria-label={`Delete ${task.title}`}
                className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-lg transition"
                onClick={() => handleDelete(task._id)}
              >
                <TrashIcon className="w-5 h-5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TaskList;
