import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

import Header from "../components/Header";
import Footer from "../components/Footer";
import TaskTable from "../components/TaskTable";
import TaskForm from "../components/TaskForm";
import TaskDetails from "../components/TaskDetails";
import Modal from "../components/Modal";
import { getTasks, createTask, updateTask, deleteTask } from "../services/taskService";
import { getSessionProfile, logout } from "../services/authService";
import { getErrorMessage } from "../services/api";
import { getTaskStats, filterTasks, newestFirst, STATUSES, PRIORITIES, STATUS_LABELS, PRIORITY_LABELS } from "../utils/tasks";

const tasksUrl = "/dashboard?view=tasks";
const statusUrl = status => `${tasksUrl}&status=${status}`;

export default function Dashboard() {
    const navigate = useNavigate();
    const [params, setParams] = useSearchParams();
    const profile = getSessionProfile();

    // Task data and UI state.
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loaded, setLoaded] = useState(false);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [search, setSearch] = useState("");
    const [priority, setPriority] = useState("");
    const [dialog, setDialog] = useState(null);
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState("");

    const view = params.get("view") || "overview";
    const status = STATUSES.includes(params.get("status")) ? params.get("status") : "";
    const active = view === "profile" ? "profile"
        : view === "tasks" ? (status === "IN_PROGRESS" ? "in-progress" : "tasks")
        : "overview";

    const requestVersion = useRef(0);

    const loadTasks = useCallback(async (signal) => {
        const version = ++requestVersion.current;
        const current = () => version === requestVersion.current && !signal?.aborted;
        setLoading(true);
        setError("");
        try {
            const data = await getTasks(signal);
            if (current()) {
                setTasks(data);
                setLoaded(true);
            }
        } catch (err) {
            if (current()) {
                setError(getErrorMessage(err, "Unable to fetch tasks."));
            }
        } finally {
            if (current()) setLoading(false);
        }
    }, []);

    useEffect(() => {
        const controller = new AbortController();
        loadTasks(controller.signal);
        return () => controller.abort();
    }, [loadTasks]);

    // Derived values update immediately when tasks are refreshed.
    const stats = getTaskStats(tasks);
    const recentTasks = newestFirst(tasks).slice(0, 5);
    const visibleTasks = filterTasks(tasks, { search, status, priority });

    function handleLogout() {
        logout();
        navigate("/login", { replace: true });
    }

    function openDialog(mode, task = null) {
        setFormError("");
        setNotice("");
        setDialog({ mode, task });
    }

    function closeDialog() {
        if (!saving) {
            setDialog(null);
            setFormError("");
        }
    }

    async function handleSave(payload) {
        if (!dialog || saving) return;
        setSaving(true);
        setFormError("");
        try {
            if (dialog.mode === "edit") {
                await updateTask(dialog.task.taskId, payload);
                setNotice("Task updated successfully.");
            } else {
                await createTask(payload);
                setNotice("Task created successfully.");
            }
            setDialog(null);
            // The POST response is a message, so fetch the authoritative task list.
            await loadTasks();
        } catch (err) {
            setFormError(getErrorMessage(err, "Unable to save task."));
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete() {
        if (!dialog?.task || saving) return;
        setSaving(true);
        setFormError("");
        try {
            await deleteTask(dialog.task.taskId);
            setDialog(null);
            setNotice("Task deleted successfully.");
            await loadTasks();
        } catch (err) {
            setFormError(getErrorMessage(err, "Unable to delete task."));
        } finally {
            setSaving(false);
        }
    }

    function changeStatus(next) {
        const nextParams = new URLSearchParams({ view: "tasks" });
        if (next) nextParams.set("status", next);
        setParams(nextParams);
    }

    const tableProps = {
        disabled: saving || loading || Boolean(error),
        onView: task => openDialog("view", task),
        onEdit: task => openDialog("edit", task),
        onDelete: task => openDialog("delete", task),
    };

    const cardData = [
        { label: "Total tasks", count: stats.total, detail: "All your tasks", link: tasksUrl, color: "blue" },
        { label: "Pending", count: stats.pending, detail: "Awaiting action", link: statusUrl("PENDING"), color: "amber" },
        { label: "In progress", count: stats.inProgress, detail: "Currently active", link: statusUrl("IN_PROGRESS"), color: "sky" },
        { label: "Completed", count: stats.completed, detail: "Successfully finished", link: statusUrl("COMPLETED"), color: "green" },
    ];

    return (
        <div className="site-shell">
            <Header profile={profile} active={active}
                onAdd={() => openDialog("create")} onLogout={handleLogout} />

            <main className="container dashboard-main">
                {notice && <p className="alert success" role="status">{notice}</p>}
                {error && (
                    <div className="alert error" role="alert">
                        <span>{error} {loaded && "Displayed tasks may be out of date."}</span>
                        <button className="text-button" onClick={() => loadTasks()} disabled={loading || saving}>Retry</button>
                    </div>
                )}

                {view === "profile" ? (
                    <section className="panel profile-panel">
                        <h1>My profile</h1>
                        <dl className="detail-grid">
                            <div><dt>Full name</dt><dd>{profile.fullName || "Not provided by login response"}</dd></div>
                            <div><dt>Email address</dt><dd>{profile.email || "Not available"}</dd></div>
                            <div><dt>Session</dt><dd>{profile.signedIn ? "Signed in" : "Expired"}</dd></div>
                        </dl>
                        <p className="muted">Profile editing is not available in this version.</p>
                        <button className="button secondary" onClick={handleLogout}>Sign out</button>
                    </section>

                ) : view === "tasks" ? (
                    <>
                        <div className="page-heading">
                            <div>
                                <h1>My tasks</h1>
                                <p>View, edit and organize your tasks.</p>
                            </div>
                            <button className="button primary" onClick={() => openDialog("create")}>+ Add task</button>
                        </div>

                        <section className="panel">
                            <div className="filters">
                                <div className="field search-field">
                                    <label htmlFor="search">Search tasks</label>
                                    <input id="search" type="search" placeholder="Search by name or description"
                                        value={search} onChange={event => setSearch(event.target.value)} />
                                </div>
                                <div className="field">
                                    <label htmlFor="status-filter">Status</label>
                                    <select id="status-filter" value={status}
                                        onChange={event => changeStatus(event.target.value)}>
                                        <option value="">All statuses</option>
                                        {STATUSES.map(item => <option key={item} value={item}>{STATUS_LABELS[item]}</option>)}
                                    </select>
                                </div>
                                <div className="field">
                                    <label htmlFor="priority-filter">Priority</label>
                                    <select id="priority-filter" value={priority}
                                        onChange={event => setPriority(event.target.value)}>
                                        <option value="">All priorities</option>
                                        {PRIORITIES.map(item => <option key={item} value={item}>{PRIORITY_LABELS[item]}</option>)}
                                    </select>
                                </div>
                                <button className="button secondary" onClick={() => {
                                    setSearch(""); setPriority(""); changeStatus("");
                                }}>Clear filters</button>
                            </div>
                            <div className="table-toolbar">
                                <span className="muted">
                                    {loaded ? `Showing ${visibleTasks.length} of ${tasks.length} tasks` : "Tasks"}
                                </span>
                                <button className="text-button" disabled={loading || saving}
                                    onClick={() => loadTasks()}>Refresh</button>
                            </div>
                            {loading && !loaded ? <p className="empty-state" role="status">Loading tasks…</p>
                                : !loaded && error ? <p className="empty-state">Tasks could not be loaded.</p>
                                : <TaskTable tasks={visibleTasks} {...tableProps}
                                    emptyText={tasks.length
                                        ? "No tasks match the selected filters."
                                        : "No tasks yet. Select Add task to get started."} />}
                        </section>
                    </>

                ) : (
                    <>
                        <div className="page-heading overview-heading">
                            <div>
                                <h1>Workspace overview</h1>
                                <p>Track your tasks and manage your day.</p>
                            </div>
                            <Link to={tasksUrl} className="button secondary">View all tasks</Link>
                        </div>

                        <section className="welcome-panel">
                            <div>
                                <p className="eyebrow">Your workspace</p>
                                <h2>{profile.fullName ? `Welcome, ${profile.fullName}` : "Welcome to OrbitDesk"}</h2>
                                <p>Plan what to do next, manage priorities and keep work moving.</p>
                            </div>
                            <button className="button welcome-button" onClick={() => openDialog("create")}>
                                + Create task
                            </button>
                        </section>

                        <section aria-label="Task summary" className="stats-grid">
                            {cardData.map(card => (
                                <Link to={card.link} key={card.label} className={`stat-card stat-${card.color}`}>
                                    <span>{card.label}</span>
                                    <strong>{loaded ? card.count : "—"}</strong>
                                    <small>{card.detail}</small>
                                </Link>
                            ))}
                        </section>

                        <section className="quick-section">
                            <h2>Task services</h2>
                            <div className="service-grid">
                                <button className="service-card" onClick={() => openDialog("create")}>
                                    <span className="service-icon" aria-hidden="true">+</span>
                                    <span className="service-copy"><strong>Create a task</strong><small>Add a new task to your workspace</small></span>
                                    <span className="service-arrow" aria-hidden="true">›</span>
                                </button>
                                <Link to={tasksUrl} className="service-card">
                                    <span className="service-icon" aria-hidden="true">≡</span>
                                    <span className="service-copy"><strong>Manage tasks</strong><small>View, edit or delete your tasks</small></span>
                                    <span className="service-arrow" aria-hidden="true">›</span>
                                </Link>
                                <Link to={statusUrl("COMPLETED")} className="service-card">
                                    <span className="service-icon" aria-hidden="true">✓</span>
                                    <span className="service-copy"><strong>Completed tasks</strong><small>Review your finished work</small></span>
                                    <span className="service-arrow" aria-hidden="true">›</span>
                                </Link>
                            </div>
                        </section>

                        <section className="panel recent-panel">
                            <div className="section-heading">
                                <div><h2>Recent tasks</h2><p>Latest tasks created in your workspace.</p></div>
                                <Link to={tasksUrl} className="button secondary small">View all</Link>
                            </div>
                            {loading && !loaded ? <p className="empty-state" role="status">Loading tasks…</p>
                                : !loaded && error ? <p className="empty-state">Tasks could not be loaded.</p>
                                : <TaskTable tasks={recentTasks} {...tableProps}
                                    emptyText="No tasks yet. Create your first task to get started." />}
                        </section>
                    </>
                )}
            </main>

            <Footer />

            {(dialog?.mode === "create" || dialog?.mode === "edit") && (
                <TaskForm key={`${dialog.mode}-${dialog.task?.taskId || "new"}`}
                    task={dialog.task} onSave={handleSave} onClose={closeDialog} busy={saving} error={formError} />
            )}
            {dialog?.mode === "view" && (
                <TaskDetails key={dialog.task.taskId} summary={dialog.task} onClose={closeDialog}
                    onEdit={task => openDialog("edit", task)} />
            )}
            {dialog?.mode === "delete" && (
                <Modal title="Delete task?" onClose={closeDialog} busy={saving}>
                    {formError && <p className="alert error" role="alert">{formError}</p>}
                    <p>Are you sure you want to delete <strong>{dialog.task.taskName}</strong>? This cannot be undone.</p>
                    <div className="modal-actions">
                        <button className="button secondary" onClick={closeDialog} disabled={saving}>Cancel</button>
                        <button className="button danger" onClick={handleDelete} disabled={saving}>
                            {saving ? "Deleting…" : "Delete task"}
                        </button>
                    </div>
                </Modal>
            )}
        </div>
    );
}
