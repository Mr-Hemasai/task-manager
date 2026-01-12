import { useEffect, useMemo, useRef, useState } from 'react';
import Header from '../components/Header.jsx';
import TaskList from '../components/TaskList.jsx';
import FilterBar from '../components/FilterBar.jsx';
import Modal from '../components/Modal.jsx';
import { createTask, deleteTask, fetchTasks, updateTask } from '../services/taskAPI.js';

const emptyTask = {
  title: '',
  description: '',
  priority: 'medium',
  dueDate: '',
  linkedTasks: [],
};

const Dashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sortBy, setSortBy] = useState('priority'); // 'priority' | 'dueDate'
  const [sortOrder, setSortOrder] = useState('asc'); // 'asc' | 'desc'
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyTask);
  const [editingTask, setEditingTask] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState('active');
  const [linkedSearch, setLinkedSearch] = useState('');

  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [deleteToast, setDeleteToast] = useState(null);
  const deleteTimeoutRef = useRef(null);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchTasks();
        setTasks(data);
      } catch (err) {
        const message = err?.response?.data?.message || 'Failed to load tasks';
        setError(message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filteredTasks = useMemo(() => {
    // Base list from current tab
    const baseList =
      activeTab === 'active'
        ? tasks.filter((t) => !t.completed)
        : tasks.filter((t) => t.completed);

    // Create a copy to keep sorting stable and non-mutating
    const list = [...baseList];

    if (sortBy === 'dueDate') {
      list.sort((a, b) => {
        const aTime = a.dueDate ? new Date(a.dueDate).getTime() : Infinity;
        const bTime = b.dueDate ? new Date(b.dueDate).getTime() : Infinity;
        const diff = aTime - bTime; // nearest -> farthest
        return sortOrder === 'asc' ? diff : -diff;
      });
    } else if (sortBy === 'priority') {
      const rank = { high: 0, medium: 1, low: 2 };
      list.sort((a, b) => {
        const diff = rank[a.priority] - rank[b.priority]; // high -> medium -> low
        return sortOrder === 'asc' ? diff : -diff;
      });
    }

    return list;
  }, [tasks, sortBy, sortOrder, activeTab]);

  const taskLookup = useMemo(() => {
    const map = {};
    for (const t of tasks) map[t._id] = t;
    return map;
  }, [tasks]);

  const onScrollToTask = (taskId) => {
    const el = document.getElementById(`task-${taskId}`);
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const resetForm = () => {
    setForm(emptyTask);
    setEditingTask(null);
    setLinkedSearch('');
  };

  const openNewModal = () => {
    resetForm();
    setModalOpen(true);
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setForm({
      title: task.title,
      description: task.description || '',
      priority: task.priority,
      dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
      linkedTasks: Array.isArray(task.linkedTasks) ? task.linkedTasks.map((id) => id.toString()) : [],
    });
    setLinkedSearch('');
    setModalOpen(true);
  };

  const finalizePendingDelete = async () => {
    if (!deleteToast) return;
    if (deleteTimeoutRef.current) {
      clearTimeout(deleteTimeoutRef.current);
      deleteTimeoutRef.current = null;
    }

    try {
      await deleteTask(deleteToast.task._id);
    } catch (err) {
      const message = err?.response?.data?.message || 'Unable to delete task';
      setError(message);
      setTasks((prev) => {
        if (prev.some((t) => t._id === deleteToast.task._id)) return prev;
        const next = [...prev];
        next.splice(Math.min(deleteToast.index, next.length), 0, deleteToast.task);
        return next;
      });
    } finally {
      setDeleteToast(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      if (editingTask) {
        const updated = await updateTask(editingTask._id, {
          ...form,
          dueDate: form.dueDate || null,
          linkedTasks: form.linkedTasks || [],
        });
        setTasks((prev) => prev.map((t) => (t._id === updated._id ? updated : t)));
      } else {
        const created = await createTask({
          ...form,
          dueDate: form.dueDate || null,
          linkedTasks: form.linkedTasks || [],
        });
        setTasks((prev) => [created, ...prev]);
      }
      setModalOpen(false);
      resetForm();
    } catch (err) {
      const message = err?.response?.data?.message || 'Unable to save task';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggle = async (task) => {
    try {
      const updated = await updateTask(task._id, { completed: !task.completed });
      setTasks((prev) => prev.map((t) => (t._id === updated._id ? updated : t)));
    } catch (err) {
      const message = err?.response?.data?.message || 'Unable to update task';
      setError(message);
    }
  };

  const handleDelete = async (task) => {
    if (deleteToast) await finalizePendingDelete();
    setTaskToDelete(task);
    setDeleteConfirmOpen(true);
  };

  const confirmDelete = () => {
    if (!taskToDelete) return;

    const deleting = taskToDelete;
    setDeleteConfirmOpen(false);
    setTaskToDelete(null);

    setTasks((prev) => {
      const indexRaw = prev.findIndex((t) => t._id === deleting._id);
      const index = indexRaw >= 0 ? indexRaw : 0;
      const next = prev.filter((t) => t._id !== deleting._id);
      setDeleteToast({ task: deleting, index });

      if (deleteTimeoutRef.current) clearTimeout(deleteTimeoutRef.current);
      deleteTimeoutRef.current = setTimeout(async () => {
        try {
          await deleteTask(deleting._id);
        } catch (err) {
          const message = err?.response?.data?.message || 'Unable to delete task';
          setError(message);
          setTasks((current) => {
            if (current.some((t) => t._id === deleting._id)) return current;
            const restored = [...current];
            restored.splice(Math.min(index, restored.length), 0, deleting);
            return restored;
          });
        } finally {
          setDeleteToast(null);
          deleteTimeoutRef.current = null;
        }
      }, 5000);

      return next;
    });
  };

  const undoDelete = () => {
    if (!deleteToast) return;
    if (deleteTimeoutRef.current) {
      clearTimeout(deleteTimeoutRef.current);
      deleteTimeoutRef.current = null;
    }

    const { task, index } = deleteToast;
    setTasks((prev) => {
      if (prev.some((t) => t._id === task._id)) return prev;
      const next = [...prev];
      const safeIndex = Math.max(0, Math.min(index, next.length));
      next.splice(safeIndex, 0, task);
      return next;
    });
    setDeleteToast(null);
  };

  useEffect(() => {
    return () => {
      if (deleteTimeoutRef.current) clearTimeout(deleteTimeoutRef.current);
    };
  }, []);

  return (
    <div className="page">
      <Header />
      <main className="container">
        <div className="toolbar" aria-label="Task tabs">
          <div className="tablist" role="tablist">
            <button
              className={`tab ${activeTab === 'active' ? 'active' : ''}`}
              role="tab"
              aria-selected={activeTab === 'active'}
              onClick={() => {
                setActiveTab('active');
              }}
            >
              Active Tasks
            </button>
            <button
              className={`tab ${activeTab === 'completed' ? 'active' : ''}`}
              role="tab"
              aria-selected={activeTab === 'completed'}
              onClick={() => {
                setActiveTab('completed');
              }}
            >
              Completed Tasks
            </button>
          </div>
          <div className="toolbar-actions">
            <button className="btn primary" onClick={openNewModal}>
              + New Task
            </button>
            <FilterBar
              sortBy={sortBy}
              setSortBy={setSortBy}
              sortOrder={sortOrder}
              setSortOrder={setSortOrder}
            />
          </div>
        </div>

        {error && <div className="alert error">{error}</div>}

        <TaskList
          tasks={filteredTasks}
          onToggle={handleToggle}
          onEdit={openEditModal}
          onDelete={handleDelete}
          loading={loading}
          error={null}
          emptyLabel={activeTab === 'active' ? 'No active tasks 🎉' : 'No completed tasks yet'}
          emptyIcon={activeTab === 'active' ? '🎉' : '✅'}
          taskLookup={taskLookup}
          onScrollToTask={onScrollToTask}
        />
      </main>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingTask ? 'Edit Task' : 'New Task'}
      >
        <form className="form" onSubmit={handleSubmit}>
          <label>
            Title
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              required
            />
          </label>
          <label>
            Description
            <textarea
              name="description"
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              rows="3"
              placeholder="Details, subtasks, links..."
            />
          </label>
          <div className="form-grid">
            <label>
              Priority
              <select
                name="priority"
                value={form.priority}
                onChange={(e) => setForm((p) => ({ ...p, priority: e.target.value }))}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </label>
            <label>
              Due Date
              <input
                type="date"
                name="dueDate"
                value={form.dueDate}
                onChange={(e) => setForm((p) => ({ ...p, dueDate: e.target.value }))}
              />
            </label>
          </div>

          <div className="linked-selector">
            <div className="linked-selector-header">
              <span className="linked-label">Linked Tasks</span>
              <span className="linked-count">{(form.linkedTasks || []).length} selected</span>
            </div>
            <input
              type="text"
              value={linkedSearch}
              onChange={(e) => setLinkedSearch(e.target.value)}
              placeholder="Search tasks to link..."
            />
            <div className="linked-options">
              {tasks
                .filter((t) => (!editingTask ? true : t._id !== editingTask._id))
                .filter((t) => t.title.toLowerCase().includes(linkedSearch.trim().toLowerCase()))
                .slice(0, 20)
                .map((t) => {
                  const checked = (form.linkedTasks || []).includes(t._id);
                  return (
                    <button
                      type="button"
                      key={t._id}
                      className={`linked-option ${checked ? 'selected' : ''}`}
                      onClick={() =>
                        setForm((p) => {
                          const existing = p.linkedTasks || [];
                          const next = checked
                            ? existing.filter((id) => id !== t._id)
                            : [...existing, t._id];
                          return { ...p, linkedTasks: next };
                        })
                      }
                    >
                      <span className="linked-option-title">{t.title}</span>
                      <span className={`badge priority-${t.priority}`}>{t.priority}</span>
                    </button>
                  );
                })}
            </div>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn primary" disabled={submitting}>
              {submitting ? 'Saving...' : editingTask ? 'Update Task' : 'Create Task'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={deleteConfirmOpen} onClose={() => setDeleteConfirmOpen(false)} title="Delete task?">
        <div className="confirm-body">
          <p className="muted">Are you sure you want to delete this task? This action cannot be undone.</p>
          <div className="modal-actions">
            <button type="button" className="btn secondary" onClick={() => setDeleteConfirmOpen(false)}>
              Cancel
            </button>
            <button type="button" className="btn danger" onClick={confirmDelete}>
              Delete
            </button>
          </div>
        </div>
      </Modal>

      {deleteToast && (
        <div className="toast" role="status" aria-live="polite">
          <span>Task deleted</span>
          <button className="toast-action" onClick={undoDelete}>
            Undo
          </button>
        </div>
      )}
    </div>
  );
};

export default Dashboard;