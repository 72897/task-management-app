import { expect, test } from "vitest";
import { visibleTasks } from "./taskView";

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
