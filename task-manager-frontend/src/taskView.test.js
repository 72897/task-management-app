import { expect, test } from "vitest";
import * as view from "./taskView";

const { visibleTasks } = view;

const TODAY = "2025-03-10";
const tasks = [
  { title: "Old report", completed: false, priority: "low", dueDate: "2025-03-09T00:00:00.000Z", createdAt: "2025-03-01" },
  { title: "Call bank", completed: false, priority: "high", dueDate: "2025-03-10T00:00:00.000Z", createdAt: "2025-03-02" },
  { title: "Buy milk", completed: true, priority: "high", dueDate: "2025-03-01T00:00:00.000Z", createdAt: "2025-03-03" },
  { title: "Saved by the first version", completed: false, createdAt: "2025-02-01" },
];
const titles = (options) =>
  visibleTasks(tasks, { filter: "All", search: "", sort: "newest", ...options }, TODAY).map((task) => task.title);

test("finished tasks go last", () => {
  expect(titles({})).toEqual(["Call bank", "Old report", "Saved by the first version", "Buy milk"]);
});

test("overdue leaves out today and finished tasks", () => {
  expect(titles({ filter: "Overdue" })).toEqual(["Old report"]);
});

test("tasks without a priority count as medium", () => {
  expect(titles({ filter: "Active", sort: "priority" })).toEqual(["Call bank", "Saved by the first version", "Old report"]);
});

test("tasks without a due date go after the rest", () => {
  expect(titles({ filter: "Active", sort: "due" })).toEqual(["Old report", "Call bank", "Saved by the first version"]);
});

test("search ignores case", () => {
  expect(titles({ search: "BANK" })).toEqual(["Call bank"]);
});

test("every filter knows its number of tasks", () => {
  expect(view.countFilters(tasks, TODAY)).toMatchObject({ All: 4, Active: 3, Overdue: 1, Done: 1 });
});

test("today has only open tasks that are due today", () => {
  expect(titles({ filter: "Today" })).toEqual(["Call bank"]);
});

test("days close to today have words", () => {
  const words = ["2025-03-10", "2025-03-11", "2025-03-09", "2025-03-15", "2025-03-08", "2025-03-30"].map((day) => view.nearDay(day, TODAY));
  expect(words).toEqual(["today", "tomorrow", "yesterday", "in 5 days", "2 days ago", ""]);
});

test("a typed task can carry its priority and day", () => {
  expect(view.readQuickTask("Pay rent tomorrow !high", "2025-12-31")).toEqual({ title: "Pay rent", priority: "high", dueDate: "2026-01-01" });
  expect(view.readQuickTask("Read !low today", TODAY)).toEqual({ title: "Read", priority: "low", dueDate: TODAY });
  expect(view.readQuickTask("Plan what to do today and later", TODAY)).toEqual({ title: "Plan what to do today and later" });
  expect(view.readQuickTask("today", TODAY)).toEqual({ title: "today" });
});

test("tasks become a Markdown checklist", () => {
  expect(view.toChecklist(tasks.slice(1, 4))).toBe("- [ ] Call bank (due 2025-03-10)\n- [x] Buy milk (due 2025-03-01)\n- [ ] Saved by the first version");
});

test("tags are read from the title", () => {
  expect(view.tagsOf({ title: "#Home call bank #money, #home and C#" })).toEqual(["home", "money"]);
  expect(view.allTags([{ title: "a #b" }, { title: "c #a #b" }, { title: "none" }])).toEqual(["a", "b"]);
});

test("the tag filter works together with the others", () => {
  const list = [{ title: "a #x", completed: false }, { title: "b #x", completed: true }, { title: "c", completed: false }];
  const shown = visibleTasks(list, { filter: "Active", search: "", sort: "newest", tag: "x" }, TODAY);
  expect(shown.map((task) => task.title)).toEqual(["a #x"]);
});

test("postponing starts from today for late tasks", () => {
  expect(view.postpone("2025-03-01", 1, TODAY)).toBe("2025-03-11");
  expect(view.postpone("2025-03-31", 1, TODAY)).toBe("2025-04-01");
  expect(view.postpone("", 7, TODAY)).toBe("2025-03-17");
});

test("the week text counts open tasks of seven days", () => {
  const due = (day, completed = false) => ({ title: "x", completed, dueDate: `${day}T00:00:00.000Z` });
  expect(view.weekText([due("2025-03-09"), due("2025-03-10"), due("2025-03-16"), due("2025-03-17"), due("2025-03-11", true), { title: "no day" }], TODAY)).toBe("2 due in the next 7 days");
  expect(view.weekText([], TODAY)).toBe("");
});

test("titles are sorted like a person would do it", () => {
  const list = ["Part 10", "part 2", "Apple"].map((title) => ({ title, completed: false }));
  expect(visibleTasks(list, { filter: "All", search: "", sort: "title" }, TODAY).map((task) => task.title)).toEqual(["Apple", "part 2", "Part 10"]);
});
