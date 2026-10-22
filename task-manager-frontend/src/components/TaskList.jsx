import { useEffect, useState } from "react";
import { fetchTasks, deleteTask, toggleTaskCompletion, updateTask } from "../api";
import { TrashIcon, CheckIcon, PencilIcon } from "@heroicons/react/outline";

const FILTERS = {
  All: () => true,
  Active: (task) => !task.completed,
  Done: (task) => task.completed,
};

const TaskList = ({ refresh }) => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("All");
  const [editing, setEditing] = useState(null); // { id, title } while a task is being edited

  useEffect(() => {
    loadTasks();
  }, [refresh]);

  const loadTasks = async () => {
    try {
      const data = await fetchTasks();
      setTasks(data);
      setError("");
    } catch (err) {
      setError("Could not load tasks. Check that the server is running.");
    }
    setLoading(false);
  };

  const handleDelete = async (id) => {
    try {
      await deleteTask(id);
      setTasks((prevTasks) => prevTasks.filter((task) => task._id !== id));
      setError("");
    } catch (err) {
      setError("Could not delete the task.");
    }
  };

  const handleToggleComplete = async (id) => {
    try {
      const updatedTask = await toggleTaskCompletion(id);
      setTasks((prevTasks) =>
        prevTasks.map((task) =>
          task._id === id ? { ...task, completed: updatedTask.completed } : task
        )
      );
      setError("");
    } catch (err) {
      setError("Could not update the task.");
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    try {
      const updatedTask = await updateTask(editing.id, { title: editing.title.trim() });
      setTasks((prevTasks) =>
        prevTasks.map((task) => (task._id === editing.id ? updatedTask : task))
      );
      setEditing(null);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Could not update the task.");
    }
  };

  const visibleTasks = tasks.filter(FILTERS[filter]);

  return (
    <div>
      <h2 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">Your Tasks</h2>

      {tasks.length > 0 && (
        <div className="flex gap-2 mb-3">
          {Object.keys(FILTERS).map((name) => (
            <button
              key={name}
              onClick={() => setFilter(name)}
              className={`px-3 py-1 rounded-full text-sm ${
                filter === name
                  ? "bg-blue-500 text-white"
                  : "bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-200"
              }`}
            >
              {name}
            </button>
          ))}
        </div>
      )}

      {error && (
        <p role="alert" className="text-red-500 text-sm mb-3">
          {error}{" "}
          <button onClick={loadTasks} className="underline">
            Reload
          </button>
        </p>
      )}

      {visibleTasks.length === 0 ? (
        !error && (
          <p className="text-gray-500 text-center">
            {loading
              ? "Loading tasks..."
              : tasks.length === 0
              ? "No tasks yet. Start adding some!"
              : "Nothing here."}
          </p>
        )
      ) : (
        <div className="space-y-3">
          {visibleTasks.map((task) => (
            <div
              key={task._id}
              className={`flex items-center justify-between p-3 bg-gray-200 dark:bg-gray-700 rounded-lg shadow transition ${
                task.completed ? "opacity-50" : ""
              }`}
            >
              {editing?.id === task._id ? (
                <form onSubmit={handleSaveEdit} className="flex flex-grow gap-2 mr-2">
                  <input
                    autoFocus
                    value={editing.title}
                    onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                    onKeyDown={(e) => e.key === "Escape" && setEditing(null)}
                    aria-label="Task title"
                    className="flex-grow min-w-0 px-2 rounded bg-white text-gray-900"
                  />
                  <button type="submit" className="text-blue-500 font-medium">
                    Save
                  </button>
                </form>
              ) : (
              <span
                className={`text-gray-900 dark:text-white cursor-pointer transition ${
                  task.completed ? "line-through text-gray-500" : ""
                }`}
                onClick={() => handleToggleComplete(task._id)}
              >
                {task.title}
              </span>
              )}

              <div className="flex items-center space-x-2">
                <button
                  aria-label={`Edit ${task.title}`}
                  className="bg-blue-500 hover:bg-blue-600 text-white p-2 rounded-lg transition"
                  onClick={() => setEditing({ id: task._id, title: task.title })}
                >
                  <PencilIcon className="w-5 h-5" />
                </button>

                <button
                  aria-label={`Mark ${task.title} as ${task.completed ? "not done" : "done"}`}
                  className={`p-2 rounded-lg transition ${
                    task.completed
                      ? "bg-gray-400 text-white"
                      : "bg-green-500 hover:bg-green-600 text-white"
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
      )}
    </div>
  );
};

export default TaskList;
