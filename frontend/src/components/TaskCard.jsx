import { format } from 'date-fns';

const priorityColors = {
  high: 'priority-high',
  medium: 'priority-medium',
  low: 'priority-low',
};

const TaskCard = ({ task, onToggle, onEdit, onDelete, taskLookup, onScrollToTask }) => {
  const dueLabel = task.dueDate ? format(new Date(task.dueDate), 'MMM d, yyyy') : 'No due date';

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const isOverdue = !task.completed && task.dueDate && new Date(task.dueDate) < startOfToday;

  const relatedTasks = (task.linkedTasks || [])
    .map((id) => {
      const key = id && typeof id === 'object' && typeof id.toString === 'function' ? id.toString() : id;
      return taskLookup ? taskLookup[key] : null;
    })
    .filter(Boolean);

  return (
    <article
      id={`task-${task._id}`}
      className={`task-card ${task.completed ? 'completed' : ''} ${isOverdue ? 'overdue' : ''}`}
    >
      <div className="task-card-header">
        <div>
          <h3 className={`task-title ${task.completed ? 'completed' : ''}`}>{task.title}</h3>
          <p className="task-desc">{task.description || 'No description provided.'}</p>
        </div>
        <div className="badge-row">
          {isOverdue && <span className="badge overdue">Overdue</span>}
          <span className={`badge ${priorityColors[task.priority]}`}>{task.priority}</span>
        </div>
      </div>
      <div className="task-card-footer">
        <div className="meta">
          <span className={`dot ${isOverdue ? 'dot-overdue' : ''}`} />
          <span>{task.completed ? '✓ Completed' : 'Pending'}</span>
          <span className="separator">•</span>
          <span>Due: {dueLabel}</span>
        </div>
        <div className="actions">
          <button className="btn ghost" onClick={() => onToggle(task)}>
            {task.completed ? 'Mark Incomplete' : 'Mark Complete'}
          </button>
          <button className="btn secondary" onClick={() => onEdit(task)}>
            Edit
          </button>
          <button className="btn danger" onClick={() => onDelete(task)}>
            Delete
          </button>
        </div>
      </div>

      {relatedTasks.length > 0 && (
        <details className="related-tasks">
          <summary>Related Tasks ({relatedTasks.length})</summary>
          <div className="related-list">
            {relatedTasks.map((t) => (
              <button
                key={t._id}
                type="button"
                className="related-item"
                onClick={() => onScrollToTask && onScrollToTask(t._id)}
              >
                <span className="related-title">{t.title}</span>
                <span className={`badge ${priorityColors[t.priority]}`}>{t.priority}</span>
              </button>
            ))}
          </div>
        </details>
      )}
    </article>
  );
};

export default TaskCard;
