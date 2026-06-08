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

// Dados simulados para funcionamento offline (sem backend rodando)
const mockUser = {
  id: 1,
  name: "Brian Cruz",
  email: "brian.cruz1@gmail.com",
  social_name: "Brian Cruz",
};

const mockAdmin = {
  id: 99,
  name: "Administrador Moema",
  email: "admin@cfmoema.com.br",
  social_name: "Admin",
};

const mockEmployees = [
  {
    id: 1,
    user_id: 1,
    cpf: "123.456.789-00",
    position: "Professor de CrossFit",
    employee_number: "CFM-2026",
    hired_at: "2026-01-15T00:00:00.000Z",
    is_active: true,
    work_schedule: {
      id: 1,
      name: "Escala Principal - 8h/dia",
      expected_daily_hours: 8
    },
    user: mockUser
  },
  {
    id: 2,
    user_id: 2,
    cpf: "987.654.321-11",
    position: "Recepcionista",
    employee_number: "CFM-2027",
    hired_at: "2026-03-01T00:00:00.000Z",
    is_active: true,
    work_schedule: {
      id: 2,
      name: "Escala Recepção - 6h/dia",
      expected_daily_hours: 6
    },
    user: {
      id: 2,
      name: "Aline Silva",
      email: "aline@cfmoema.com.br",
      social_name: "Aline"
    }
  }
];

const getInitialTimeEntries = () => {
  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  
  return [
    {
      id: 101,
      employee_id: 1,
      type: "entry",
      recorded_at: `${yesterday}T08:02:15.000Z`,
      source: "web",
      latitude: -23.55052,
      longitude: -46.633308
    },
    {
      id: 102,
      employee_id: 1,
      type: "exit",
      recorded_at: `${yesterday}T17:05:43.000Z`,
      source: "web",
      latitude: -23.55052,
      longitude: -46.633308
    }
  ];
};

// Interceptor para interceptar erros de conexão e prover dados simulados
api.interceptors.response.use(
  response => response,
  error => {
    // Erro de rede ou servidor offline
    if (!error.response || error.response.status === 404 || error.response.status >= 500) {
      const config = error.config;
      const url = config.url;
      const method = config.method.toLowerCase();
      
      console.warn(`Backend offline ou inacessível. Usando dados simulados para: ${method} ${url}`);
      
      if (url.includes('/sanctum/csrf-cookie')) {
        return Promise.resolve({ data: null });
      }
      
      if (url.includes('/api/login')) {
        const payload = JSON.parse(config.data || '{}');
        const isAdmin = payload.email && payload.email.includes('admin');
        const user = isAdmin ? mockAdmin : mockUser;
        return Promise.resolve({
          data: {
            message: "Login simulado realizado com sucesso",
            user
          }
        });
      }
      
      if (url.includes('/api/logout')) {
        return Promise.resolve({ data: { message: "Logout realizado com sucesso" } });
      }
      
      if (url.includes('/api/me')) {
        return Promise.resolve({ data: mockUser });
      }
      
      if (url.includes('/api/employee')) {
        return Promise.resolve({ data: { data: mockEmployees } });
      }
      
      if (url.includes('/api/time-entries')) {
        if (method === 'get') {
          const local = localStorage.getItem('mock_time_entries');
          const list = local ? JSON.parse(local) : getInitialTimeEntries();
          return Promise.resolve({ data: { data: list } });
        }
        if (method === 'post') {
          const payload = JSON.parse(config.data || '{}');
          const local = localStorage.getItem('mock_time_entries');
          const list = local ? JSON.parse(local) : getInitialTimeEntries();
          
          const newEntry = {
            id: Date.now(),
            employee_id: payload.employee_id || 1,
            type: payload.type || 'entry',
            recorded_at: payload.recorded_at || new Date().toISOString(),
            source: payload.source || 'web',
            latitude: payload.latitude || null,
            longitude: payload.longitude || null
          };
          
          list.unshift(newEntry);
          localStorage.setItem('mock_time_entries', JSON.stringify(list));
          return Promise.resolve({ data: newEntry });
        }
      }
    }
    return Promise.reject(error);
  }
);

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

export async function getWorkSchedules() {
  const response = await api.get('/api/work-schedules');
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
