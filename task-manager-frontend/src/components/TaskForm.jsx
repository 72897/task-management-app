import { useState } from "react";
import { addTask } from "../api";
import { PRIORITIES, readQuickTask } from "../taskView";

const EMPTY = { title: "", priority: "medium", dueDate: "" };

const TaskForm = ({ onTaskAdded }) => {
  const [task, setTask] = useState(EMPTY);
  const [error, setError] = useState("");

  const change = (e) => setTask({ ...task, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!task.title.trim()) return;
    try {
      await addTask({ ...task, ...readQuickTask(task.title) });
      setTask(EMPTY);
      setError("");
      onTaskAdded();
    } catch (err) {
      setError(err.response?.data?.message || "Could not add the task");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mb-4">
      <div className="bg-gray-100 dark:bg-gray-700 p-2 rounded-lg">
        <input
          type="text"
          name="title"
          value={task.title}
          onChange={change}
          maxLength={100}
          className="w-full bg-transparent outline-hidden p-2 text-gray-900 dark:text-white"
          placeholder="New task, for example: Pay rent tomorrow !high"
        />
        <div className="flex flex-wrap items-center gap-2">
          <select name="priority" value={task.priority} onChange={change} aria-label="Priority" className="field">
            {PRIORITIES.map((name) => (
              <option key={name} value={name}>
                {name} priority
              </option>
            ))}
          </select>
          <input type="date" name="dueDate" value={task.dueDate} onChange={change} aria-label="Due date" className="field" />
          <button
            type="submit"
            className="ml-auto bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition"
          >
            Add
          </button>
        </div>
      </div>
      {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
    </form>
  );
};

export default TaskForm;
