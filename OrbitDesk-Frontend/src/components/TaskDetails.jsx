import { useEffect, useState } from "react";
import { getTaskById } from "../services/taskService";
import { getErrorMessage } from "../services/api";
import { formatDate, STATUS_LABELS, PRIORITY_LABELS } from "../utils/tasks";
import Modal from "./Modal";

export default function TaskDetails({ summary, onClose, onEdit }) {
    const [task, setTask] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        const controller = new AbortController();
        getTaskById(summary.taskId, controller.signal)
            .then(result => { if (!controller.signal.aborted) setTask(result); })
            .catch(err => {
                if (!controller.signal.aborted) {
                    setError(getErrorMessage(err, "Unable to fetch task details."));
                }
            });
        return () => controller.abort();
    }, [summary.taskId]);

    return (
        <Modal title="Task details" onClose={onClose}>
            {error && <p className="alert error" role="alert">{error}</p>}
            {!task && !error && <p role="status">Loading task details…</p>}
            {task && (
                <>
                    <h3 className="detail-title">{task.taskName}</h3>
                    <p className="detail-description">{task.taskDescription}</p>
                    <dl className="detail-grid">
                        <div><dt>Task ID</dt><dd>{task.taskId}</dd></div>
                        <div><dt>Status</dt><dd>{STATUS_LABELS[task.taskStatus]}</dd></div>
                        <div><dt>Priority</dt><dd>{PRIORITY_LABELS[task.taskPriority]}</dd></div>
                        <div><dt>Due date</dt><dd>{formatDate(task.taskDueDate, true)}</dd></div>
                        <div><dt>Created</dt><dd>{task.taskCreateTime ? formatDate(task.taskCreateTime, true) : "Not available"}</dd></div>
                    </dl>
                    <div className="modal-actions">
                        <button className="button secondary" onClick={onClose}>Close</button>
                        <button className="button primary" onClick={() => onEdit(task)}>Edit task</button>
                    </div>
                </>
            )}
        </Modal>
    );
}
