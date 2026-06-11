import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000',
  withCredentials: true,
  withXSRFToken: true,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});



export async function getCsrfCookie() {
  await api.get('/sanctum/csrf-cookie');
}

export async function login(email, password) {
  await getCsrfCookie();
  const response = await api.post('/api/login', { email, password });
  return response.data;
}

export async function logout() {
  const response = await api.post('/api/logout');
  return response.data;
}

export async function getMe() {
  const response = await api.get('/api/me');
  return response.data;
}

export async function getUsers() {
  const response = await api.get('/api/users');
  return response.data;
}

export async function getUser(id) {
  const response = await api.get(`/api/users/${id}`);
  return response.data;
}

export async function updateUser(id, data) {
  await getCsrfCookie();
  const response = await api.put(`/api/users/${id}`, data);
  return response.data;
}

export async function createUser(data) {
  await getCsrfCookie();
  const response = await api.post('/api/users', data);
  return response.data;
}

export async function deleteUser(id) {
  await getCsrfCookie();
  const response = await api.delete(`/api/users/${id}`);
  return response.data;
}

export async function getEmployees() {
  const response = await api.get('/api/employee');
  return response.data;
}

export async function getEmployee(id) {
  const response = await api.get(`/api/employee/${id}`);
  return response.data;
}

export async function createEmployee(data) {
  await getCsrfCookie();
  const response = await api.post('/api/employee', data);
  return response.data;
}

export async function updateEmployee(id, data) {
  await getCsrfCookie();
  const response = await api.put(`/api/employee/${id}`, data);
  return response.data;
}

export async function deleteEmployee(id) {
  await getCsrfCookie();
  const response = await api.delete(`/api/employee/${id}`);
  return response.data;
}

export async function getTimeEntries(params = {}) {
  const response = await api.get('/api/time-entries', { params });
  return response.data;
}

export async function createTimeEntry(data) {
  await getCsrfCookie();
  const response = await api.post('/api/time-entries', data);
  return response.data;
}

export async function getTimeEntry(id) {
  const response = await api.get(`/api/time-entries/${id}`);
  return response.data;
}

export async function updateTimeEntry(id, data) {
  await getCsrfCookie();
  const response = await api.put(`/api/time-entries/${id}`, data);
  return response.data;
}

export async function deleteTimeEntry(id) {
  await getCsrfCookie();
  const response = await api.delete(`/api/time-entries/${id}`);
  return response.data;
}

export async function getWorkSchedules() {
  const response = await api.get('/api/work-schedules');
  return response.data;
}

export async function createWorkSchedule(data) {
  await getCsrfCookie();
  const response = await api.post('/api/work-schedules', data);
  return response.data;
}

export async function updateWorkSchedule(id, data) {
  await getCsrfCookie();
  const response = await api.put(`/api/work-schedules/${id}`, data);
  return response.data;
}

export async function deleteWorkSchedule(id) {
  await getCsrfCookie();
  const response = await api.delete(`/api/work-schedules/${id}`);
  return response.data;
}

export async function getNotifications() {
  const response = await api.get('/api/notifications');
  return response.data;
}

export async function markNotificationRead(id) {
  await getCsrfCookie();
  const response = await api.patch(`/api/notifications/${id}/read`);
  return response.data;
}

export async function markAllNotificationsRead() {
  await getCsrfCookie();
  const response = await api.patch('/api/notifications/read-all');
  return response.data;
}

export default api;
