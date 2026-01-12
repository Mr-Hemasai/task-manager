import mongoose from 'mongoose';
import Task from '../models/Task.js';

const normalizeLinkedTasks = async ({ linkedTasks, userId, excludeTaskId }) => {
  if (linkedTasks === undefined) return undefined;
  if (!Array.isArray(linkedTasks)) return [];

  const validIds = linkedTasks
    .filter((id) => mongoose.Types.ObjectId.isValid(id))
    .map((id) => id.toString())
    .filter((id) => (excludeTaskId ? id !== excludeTaskId.toString() : true));

  if (!validIds.length) return [];

  const owned = await Task.find({ _id: { $in: validIds }, user: userId }).select('_id');
  return owned.map((t) => t._id);
};

export const createTask = async (req, res, next) => {
  try {
    const { title, description, priority, dueDate, linkedTasks } = req.body;

    if (!title) {
      return res.status(400).json({ message: 'Title is required.' });
    }

    const normalizedLinkedTasks = await normalizeLinkedTasks({
      linkedTasks,
      userId: req.userId,
    });

    const task = await Task.create({
      user: req.userId,
      title,
      description: description || '',
      priority: priority || 'medium',
      dueDate: dueDate || null,
      ...(normalizedLinkedTasks !== undefined ? { linkedTasks: normalizedLinkedTasks } : {}),
    });

    return res.status(201).json({ task });
  } catch (error) {
    next(error);
  }
};

export const getTasks = async (req, res, next) => {
  try {
    const tasks = await Task.find({ user: req.userId }).sort({ createdAt: -1 });
    return res.status(200).json({ tasks });
  } catch (error) {
    next(error);
  }
};

export const updateTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updates = { ...req.body };

    if (Object.prototype.hasOwnProperty.call(updates, 'linkedTasks')) {
      const normalizedLinkedTasks = await normalizeLinkedTasks({
        linkedTasks: updates.linkedTasks,
        userId: req.userId,
        excludeTaskId: id,
      });

      if (normalizedLinkedTasks === undefined) {
        delete updates.linkedTasks;
      } else {
        updates.linkedTasks = normalizedLinkedTasks;
      }
    }

    const task = await Task.findOneAndUpdate({ _id: id, user: req.userId }, updates, {
      new: true,
      runValidators: true,
    });

    if (!task) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    return res.status(200).json({ task });
  } catch (error) {
    next(error);
  }
};

export const deleteTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    const deleted = await Task.findOneAndDelete({ _id: id, user: req.userId });

    if (!deleted) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    return res.status(200).json({ message: 'Task deleted.' });
  } catch (error) {
    next(error);
  }
};
