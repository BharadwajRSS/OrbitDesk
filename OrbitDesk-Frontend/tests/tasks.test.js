import test from "node:test";
import assert from "node:assert/strict";
import { filterTasks, formatDate, getTaskStats, newestFirst, toDateInput, toTaskPayload } from "../src/utils/tasks.js";

const sample = [
    { taskId: 1, taskName: "Backend", taskDescription: "Spring Boot", taskStatus: "COMPLETED", taskPriority: "LOW", taskCreateTime: "2026-12-20T10:00:00" },
    { taskId: 2, taskName: "Frontend", taskDescription: "React form", taskStatus: "IN_PROGRESS", taskPriority: "HIGH", taskCreateTime: "2026-12-25T10:00:00" },
    { taskId: 3, taskName: "Tests", taskDescription: "API validation", taskStatus: "PENDING", taskPriority: "MEDIUM", taskCreateTime: "2026-12-24T10:00:00" },
];

test("statistics derive from task statuses, including an empty list", () => {
    assert.deepEqual(getTaskStats(sample), { total: 3, pending: 1, inProgress: 1, completed: 1 });
    assert.deepEqual(getTaskStats([]), { total: 0, pending: 0, inProgress: 0, completed: 0 });
});

test("sort newest first without changing the original array", () => {
    assert.deepEqual(newestFirst(sample).map(task => task.taskId), [2, 3, 1]);
    assert.deepEqual(sample.map(task => task.taskId), [1, 2, 3]);
});

test("search, status and priority filters combine", () => {
    assert.deepEqual(filterTasks(sample, { search: "react", status: "IN_PROGRESS", priority: "HIGH" }).map(task => task.taskId), [2]);
    assert.deepEqual(filterTasks(sample, { search: "react", status: "COMPLETED" }), []);
    assert.deepEqual(filterTasks(sample).map(task => task.taskId), [2, 3, 1]);
});

test("create payload omits status and uses null for an optional date", () => {
    assert.deepEqual(toTaskPayload({
        taskName: "  Test ", taskDescription: " API ", taskStatus: "IN_PROGRESS",
        taskPriority: "HIGH", taskDueDate: "",
    }), { taskName: "Test", taskDescription: "API", taskPriority: "HIGH", taskDueDate: null });
});

test("edit payload contains status and local date-time with seconds", () => {
    assert.deepEqual(toTaskPayload({
        taskName: "Task", taskDescription: "Details", taskPriority: "MEDIUM",
        taskStatus: "COMPLETED", taskDueDate: "2026-12-30T18:20",
    }, true), {
        taskName: "Task", taskDescription: "Details", taskPriority: "MEDIUM",
        taskStatus: "COMPLETED", taskDueDate: "2026-12-30T18:20:00",
    });
    assert.equal(toDateInput("2026-12-30T18:20:33.123456"), "2026-12-30T18:20:33");
    assert.equal(formatDate(null), "No due date");
});
