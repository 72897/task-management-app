export const PRIORITIES = ["low", "medium", "high"];

export const FILTERS = {
  All: () => true,
  Active: (task) => !task.completed,
  Overdue: (task, today) => !task.completed && Boolean(task.dueDate) && dayOf(task) < today,
  Done: (task) => task.completed,
};

// Due dates are saved as midnight UTC, so the first 10 characters are the day the user picked
export const dayOf = (task) => (task.dueDate ? task.dueDate.slice(0, 10) : "");
export const todayString = () => new Date().toLocaleDateString("en-CA");

const SORTS = {
  newest: (a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""),
  due: (a, b) => (dayOf(a) || "9999").localeCompare(dayOf(b) || "9999"),
  priority: (a, b) => PRIORITIES.indexOf(b.priority || "medium") - PRIORITIES.indexOf(a.priority || "medium"),
};

export function visibleTasks(tasks, { filter, search, sort }, today = todayString()) {
  const term = search.trim().toLowerCase();
  return tasks
    .filter((task) => FILTERS[filter](task, today) && task.title.toLowerCase().includes(term))
    .sort((a, b) => Number(a.completed) - Number(b.completed) || SORTS[sort](a, b));
}
