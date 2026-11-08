import axios from "axios";

const API_URL = import.meta.env.REACT_APP_API_URL || "http://localhost:5000/api";

export const fetchTasks = async () => {
  const response = await axios.get(`${API_URL}/tasks`);
  return response.data;
};

export const addTask = async (task) => {
  const response = await axios.post(`${API_URL}/tasks`, task);
  return response.data;
};

export const deleteTask = async (id) => {
  // Let failures reach the caller so the task is not removed from the list
  const response = await axios.delete(`${API_URL}/tasks/${id}`);
  return response.data;
};

export const toggleTaskCompletion = async (id) => {
  const response = await axios.put(`${API_URL}/tasks/${id}/toggle`); // Ensure this route exists in the backend
  return response.data;
};

export const updateTask = async (id, changes) => {
  const response = await axios.put(`${API_URL}/tasks/${id}`, changes);
  return response.data;
};

export const clearCompleted = async () => {
  const response = await axios.delete(`${API_URL}/tasks/completed`);
  return response.data;
};
