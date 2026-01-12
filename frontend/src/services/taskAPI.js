import api from './authAPI.js';

export const fetchTasks = async () => {
  const { data } = await api.get('/tasks');
  return data.tasks;
};

export const createTask = async (payload) => {
  const { data } = await api.post('/tasks', payload);
  return data.task;
};

export const updateTask = async (id, payload) => {
  const { data } = await api.put(`/tasks/${id}`, payload);
  return data.task;
};

export const deleteTask = async (id) => {
  await api.delete(`/tasks/${id}`);
};
