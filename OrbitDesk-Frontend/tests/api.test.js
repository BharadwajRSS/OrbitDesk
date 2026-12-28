import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";

test("task API methods use correct routes, body and Bearer token; assumed auth contract works", async () => {
    const storage = new Map();
    globalThis.localStorage = {
        getItem: key => storage.get(key) ?? null,
        setItem: (key, value) => storage.set(key, String(value)),
        removeItem: key => storage.delete(key),
    };
    const server = await createServer({
        configFile: false,
        appType: "custom",
        optimizeDeps: { noDiscovery: true, include: [] },
        server: { middlewareMode: true, watch: null },
    });

    try {
        const { api } = await server.ssrLoadModule("/src/services/api.js");
        const auth = await server.ssrLoadModule("/src/services/authService.js");
        const task = await server.ssrLoadModule("/src/services/taskService.js");
        const claims = Buffer.from(JSON.stringify({
            sub: "demo@example.test",
            exp: Math.floor(Date.now() / 1000) + 3600,
        })).toString("base64url");
        const token = `header.${claims}.signature`;
        const seen = [];

        api.defaults.adapter = async config => {
            seen.push({
                method: config.method,
                url: config.url,
                body: config.data ? JSON.parse(config.data) : undefined,
                auth: config.headers.get("Authorization"),
            });
            const data = ({
                "/auth/login": { token, fullName: "Demo User" },
                "/auth/register": "Registered",
                "/tasks/getTasks": [{ taskId: 17 }],
                "/tasks/getTask/17": { taskId: 17 },
                "/tasks/createTask": "Created",
                "/tasks/updateTask/17": { taskId: 17, taskStatus: "COMPLETED" },
            })[config.url];
            return { status: 200, statusText: "OK", headers: {}, config, data };
        };

        await auth.register({ fullName: "Demo User", email: "demo@example.test", password: "test" });
        await auth.login({ email: "demo@example.test", password: "test" });
        assert.equal(auth.hasSession(), true);
        assert.equal(auth.getSessionProfile().fullName, "Demo User");

        const create = { taskName: "Task", taskDescription: "Details", taskPriority: "HIGH", taskDueDate: null };
        const update = { ...create, taskStatus: "COMPLETED" };
        assert.deepEqual(await task.getTasks(), [{ taskId: 17 }]);
        assert.deepEqual(await task.getTaskById(17), { taskId: 17 });
        assert.equal(await task.createTask(create), "Created");
        assert.equal((await task.updateTask(17, update)).taskStatus, "COMPLETED");
        await task.deleteTask(17);

        assert.deepEqual(seen.slice(2), [
            { method: "get", url: "/tasks/getTasks", body: undefined, auth: `Bearer ${token}` },
            { method: "get", url: "/tasks/getTask/17", body: undefined, auth: `Bearer ${token}` },
            { method: "post", url: "/tasks/createTask", body: create, auth: `Bearer ${token}` },
            { method: "put", url: "/tasks/updateTask/17", body: update, auth: `Bearer ${token}` },
            { method: "delete", url: "/tasks/deleteTask/17", body: undefined, auth: `Bearer ${token}` },
        ]);
        assert.deepEqual(seen.slice(0, 2).map(({method,url}) => ({method,url})), [
            { method: "post", url: "/auth/register" },
            { method: "post", url: "/auth/login" },
        ]);

        auth.logout();
        assert.equal(auth.hasSession(), false);
        assert.equal(storage.size, 0);
    } finally {
        delete globalThis.localStorage;
        await server.close();
    }
});
