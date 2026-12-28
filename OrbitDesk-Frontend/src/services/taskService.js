import { api, getAuthConfig } from "./api";

export async function getTasks(signal) {
    const response = await api.get("/tasks/getTasks", getAuthConfig(signal));
    if (!Array.isArray(response.data)) {
        throw new Error("Expected an array of tasks from the backend.");
    }
    return response.data;
}

export async function getTaskById(taskId, signal) {
    const response = await api.get(
        `/tasks/getTask/${encodeURIComponent(taskId)}`,
        getAuthConfig(signal)
    );
    if (!response.data || typeof response.data !== "object") {
        throw new Error("Task details were not returned by the backend.");
    }
    return response.data;
}

export async function createTask(taskData) {
    const response = await api.post(
        "/tasks/createTask", taskData, getAuthConfig()
    );
    return response.data;
}

export async function updateTask(taskId, taskData) {
    const response = await api.put(
        `/tasks/updateTask/${encodeURIComponent(taskId)}`,
        taskData,
        getAuthConfig()
    );
    return response.data;
}

export async function deleteTask(taskId) {
    const response = await api.delete(
        `/tasks/deleteTask/${encodeURIComponent(taskId)}`,
        getAuthConfig()
    );
    return response.data;
}
