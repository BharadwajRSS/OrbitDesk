export const STATUSES = ["PENDING", "IN_PROGRESS", "COMPLETED"];
export const PRIORITIES = ["LOW", "MEDIUM", "HIGH"];

export const STATUS_LABELS = {
    PENDING: "Pending",
    IN_PROGRESS: "In progress",
    COMPLETED: "Completed",
};

export const PRIORITY_LABELS = {
    LOW: "Low",
    MEDIUM: "Medium",
    HIGH: "High",
};

export function getTaskStats(tasks) {
    return {
        total: tasks.length,
        pending: tasks.filter(task => task.taskStatus === "PENDING").length,
        inProgress: tasks.filter(task => task.taskStatus === "IN_PROGRESS").length,
        completed: tasks.filter(task => task.taskStatus === "COMPLETED").length,
    };
}

export function newestFirst(tasks) {
    return [...tasks].sort((a, b) =>
        String(b.taskCreateTime || "").localeCompare(String(a.taskCreateTime || ""))
        || Number(b.taskId) - Number(a.taskId)
    );
}

export function filterTasks(tasks, { search = "", status = "", priority = "" } = {}) {
    const query = search.trim().toLowerCase();
    return newestFirst(tasks).filter(task => (
        (!status || task.taskStatus === status) &&
        (!priority || task.taskPriority === priority) &&
        (!query || [task.taskName, task.taskDescription]
            .some(value => String(value || "").toLowerCase().includes(query)))
    ));
}

// Spring Boot expects LocalDateTime, not a UTC timestamp.
export function toDateInput(value) {
    if (!value) return "";
    const match = String(value).match(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?/);
    return match ? match[0] : "";
}

export function toTaskPayload(form, editing = false) {
    let due = toDateInput(form.taskDueDate);
    if (due && due.length === 16) due += ":00";

    return {
        taskName: form.taskName.trim(),
        taskDescription: form.taskDescription.trim(),
        taskPriority: form.taskPriority,
        taskDueDate: due || null,
        ...(editing ? { taskStatus: form.taskStatus } : {}),
    };
}

export function formatDate(date, showTime = false) {
    if (!date) return "No due date";
    const parsed = new Date(date);
    if (Number.isNaN(parsed.valueOf())) return String(date);
    return new Intl.DateTimeFormat("en-IN", {
        day: "numeric", month: "short", year: "numeric",
        ...(showTime ? { hour: "numeric", minute: "2-digit" } : {}),
    }).format(parsed);
}
