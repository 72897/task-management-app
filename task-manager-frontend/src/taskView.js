export const PRIORITIES = ["low", "medium", "high"];

export const FILTERS = {
  All: () => true,
  Active: (task) => !task.completed,
  Today: (task, today) => !task.completed && dayOf(task) === today,
  Overdue: (task, today) => !task.completed && Boolean(task.dueDate) && dayOf(task) < today,
  Done: (task) => task.completed,
};

// Due dates are saved as midnight UTC, so the first 10 characters are the day the user picked
export const dayOf = (task) => (task.dueDate ? task.dueDate.slice(0, 10) : "");
export const todayString = () => new Date().toLocaleDateString("en-CA");

const SORTS = {
  newest: (a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""),
  due: (a, b) => (dayOf(a) || "9999").localeCompare(dayOf(b) || "9999"),
  title: (a, b) => a.title.localeCompare(b.title, undefined, { numeric: true, sensitivity: "base" }),
  priority: (a, b) => PRIORITIES.indexOf(b.priority || "medium") - PRIORITIES.indexOf(a.priority || "medium"),
};

export function visibleTasks(tasks, { filter, search, sort, tag = "" }, today = todayString()) {
  const term = search.trim().toLowerCase();
  return tasks
    .filter((task) => FILTERS[filter](task, today) && (!tag || tagsOf(task).includes(tag)) && task.title.toLowerCase().includes(term))
    .sort((a, b) => Number(a.completed) - Number(b.completed) || SORTS[sort](a, b));
}

export const countFilters = (tasks, today = todayString()) =>
  Object.fromEntries(Object.entries(FILTERS).map(([name, keep]) => [name, tasks.filter((task) => keep(task, today)).length]));

/** "today", "tomorrow", "in 5 days", "2 days ago", or "" when the day is more than a week away. */
export function nearDay(day, today = todayString()) {
  const days = Math.round((Date.parse(day) - Date.parse(today)) / 86_400_000);
  if (Math.abs(days) > 7) return "";
  if (days === 0) return "today";
  if (Math.abs(days) === 1) return days > 0 ? "tomorrow" : "yesterday";
  return days > 0 ? `in ${days} days` : `${-days} days ago`;
}

/** "Pay rent tomorrow !high" -> { title: "Pay rent", priority: "high", dueDate: "..." }. Only the last words count. */
export function readQuickTask(text, today = todayString()) {
  const found = {};
  const words = text.trim().split(/\s+/);
  while (words.length > 1) {
    const word = words.at(-1).toLowerCase();
    if (!found.priority && word[0] === "!" && PRIORITIES.includes(word.slice(1))) found.priority = word.slice(1);
    else if (!found.dueDate && (word === "today" || word === "tomorrow")) {
      found.dueDate = new Date(Date.parse(today) + (word === "today" ? 0 : 86_400_000)).toISOString().slice(0, 10);
    } else break;
    words.pop();
  }
  return { title: words.join(" "), ...found };
}

export const toChecklist = (tasks) =>
  tasks.map((task) => `- [${task.completed ? "x" : " "}] ${task.title}${task.dueDate ? ` (due ${dayOf(task)})` : ""}`).join("\n");

/** "Call bank #home #Money" -> ["home", "money"]. The # must start a word, so "C#" is no tag. */
export const tagsOf = (task) =>
  [...new Set([...task.title.matchAll(/(?:^|\s)#([\p{L}\p{N}_-]+)/gu)].map((match) => match[1].toLowerCase()))];

export const allTags = (tasks) => [...new Set(tasks.flatMap(tagsOf))].sort();

/** Late tasks are counted from today, others from their own day. */
export function postpone(day, days = 1, today = todayString()) {
  const from = day > today ? day : today;
  return new Date(Date.parse(from) + days * 86_400_000).toISOString().slice(0, 10);
}

export function weekText(tasks, today = todayString()) {
  const end = postpone(today, 6, today);
  const count = tasks.filter((task) => !task.completed && dayOf(task) >= today && dayOf(task) <= end).length;
  return count === 0 ? "" : `${count} due in the next 7 days`;
}
