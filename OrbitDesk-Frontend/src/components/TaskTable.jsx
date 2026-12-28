import { formatDate, STATUS_LABELS, PRIORITY_LABELS } from "../utils/tasks";

export default function TaskTable({ tasks, disabled, onView, onEdit, onDelete, emptyText }) {
    if (!tasks.length) {
        return <div className="empty-state">{emptyText || "No tasks to display."}</div>;
    }

    return (
        <div className="table-scroll">
            <table className="task-table">
                <thead>
                    <tr>
                        <th scope="col">Task</th>
                        <th scope="col">Priority</th>
                        <th scope="col">Status</th>
                        <th scope="col">Due date</th>
                        <th scope="col">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {tasks.map(task => (
                        <tr key={task.taskId}>
                            <td>
                                <button type="button" className="task-name"
                                    onClick={() => onView(task)} disabled={disabled}>
                                    {task.taskName}
                                </button>
                                <span className="task-description">{task.taskDescription}</span>
                            </td>
                            <td>
                                <span className={`tag priority-${String(task.taskPriority).toLowerCase()}`}>
                                    {PRIORITY_LABELS[task.taskPriority] || task.taskPriority}
                                </span>
                            </td>
                            <td>
                                <span className={`tag status-${String(task.taskStatus).toLowerCase()}`}>
                                    {STATUS_LABELS[task.taskStatus] || task.taskStatus}
                                </span>
                            </td>
                            <td className="date-cell">{formatDate(task.taskDueDate)}</td>
                            <td>
                                <div className="table-actions">
                                    <button type="button" className="button small secondary"
                                        aria-label={`Edit ${task.taskName}`} disabled={disabled}
                                        onClick={() => onEdit(task)}>Edit</button>
                                    <button type="button" className="button small danger-outline"
                                        aria-label={`Delete ${task.taskName}`} disabled={disabled}
                                        onClick={() => onDelete(task)}>Delete</button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
