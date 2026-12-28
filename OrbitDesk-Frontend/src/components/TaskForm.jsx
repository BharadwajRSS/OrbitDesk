import { useState } from "react";
import Modal from "./Modal";
import { PRIORITIES, STATUSES, STATUS_LABELS, PRIORITY_LABELS, toDateInput, toTaskPayload } from "../utils/tasks";

export default function TaskForm({ task, onSave, onClose, busy, error }) {
    const editing = Boolean(task);
    const [form, setForm] = useState({
        taskName: task?.taskName || "",
        taskDescription: task?.taskDescription || "",
        taskPriority: task?.taskPriority || "MEDIUM",
        taskStatus: task?.taskStatus || "PENDING",
        taskDueDate: toDateInput(task?.taskDueDate),
    });
    const [validation, setValidation] = useState("");

    function handleChange(event) {
        setForm(previous => ({ ...previous, [event.target.name]: event.target.value }));
        setValidation("");
    }

    function handleSubmit(event) {
        event.preventDefault();
        if (busy) return;

        if (!form.taskName.trim() || !form.taskDescription.trim()) {
            setValidation("Task name and description cannot be blank.");
            return;
        }

        onSave(toTaskPayload(form, editing));
    }

    return (
        <Modal title={editing ? "Edit task" : "Create task"} onClose={onClose} busy={busy}>
            <form className="task-form" onSubmit={handleSubmit}>
                {(error || validation) && <p className="alert error" role="alert">{validation || error}</p>}

                <div className="field">
                    <label htmlFor="taskName">Task name <span className="required">*</span></label>
                    <input id="taskName" name="taskName" value={form.taskName}
                        onChange={handleChange} required maxLength={255} disabled={busy}
                        placeholder="e.g. Complete API integration" />
                </div>

                <div className="field">
                    <label htmlFor="taskDescription">Description <span className="required">*</span></label>
                    <textarea id="taskDescription" name="taskDescription" rows={4} value={form.taskDescription}
                        onChange={handleChange} required maxLength={255} disabled={busy}
                        placeholder="What needs to be done?" />
                </div>

                <div className="form-grid">
                    <div className="field">
                        <label htmlFor="taskPriority">Priority <span className="required">*</span></label>
                        <select id="taskPriority" name="taskPriority" value={form.taskPriority}
                            onChange={handleChange} disabled={busy} required>
                            {PRIORITIES.map(priority => <option value={priority} key={priority}>
                                {PRIORITY_LABELS[priority]}
                            </option>)}
                        </select>
                    </div>
                    <div className="field">
                        <label htmlFor="taskStatus">Status</label>
                        <select id="taskStatus" name="taskStatus" value={form.taskStatus}
                            onChange={handleChange} disabled={!editing || busy}>
                            {STATUSES.map(status => <option value={status} key={status}>
                                {STATUS_LABELS[status]}
                            </option>)}
                        </select>
                        {!editing && <span className="field-help">New tasks start as Pending.</span>}
                    </div>
                </div>
                <div className="field">
                    <label htmlFor="taskDueDate">Due date and time <span className="optional">(optional)</span></label>
                    <input type="datetime-local" id="taskDueDate" name="taskDueDate"
                        value={form.taskDueDate} step="1" onChange={handleChange} disabled={busy} />
                    {form.taskDueDate && (
                        <button type="button" className="text-button" disabled={busy}
                            onClick={() => setForm(previous => ({ ...previous, taskDueDate: "" }))}>
                            Clear due date
                        </button>
                    )}
                </div>

                <div className="modal-actions">
                    <button type="button" className="button secondary" onClick={onClose} disabled={busy}>
                        Cancel
                    </button>
                    <button type="submit" className="button primary" disabled={busy}>
                        {busy ? "Saving…" : editing ? "Save changes" : "Create task"}
                    </button>
                </div>
            </form>
        </Modal>
    );
}
