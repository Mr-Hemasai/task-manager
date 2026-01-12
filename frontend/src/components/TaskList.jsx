import TaskCard from './TaskCard.jsx';

const TaskList = ({
  tasks,
  onToggle,
  onEdit,
  onDelete,
  loading,
  error,
  emptyLabel,
  emptyIcon,
  taskLookup,
  onScrollToTask,
}) => {
  if (loading) return <div className="center-message">Loading tasks...</div>;
  if (error) return <div className="center-message error">{error}</div>;

  if (!tasks.length) {
    return (
      <div className="empty-state">
        <div className="empty-icon">{emptyIcon || '📋'}</div>
        <div className="empty-title">{emptyLabel || 'No tasks yet.'}</div>
      </div>
    );
  }

  return (
    <div className="task-grid">
      {tasks.map((task) => (
        <TaskCard
          key={task._id}
          task={task}
          onToggle={onToggle}
          onEdit={onEdit}
          onDelete={onDelete}
          taskLookup={taskLookup}
          onScrollToTask={onScrollToTask}
        />
      ))}
    </div>
  );
};

export default TaskList;