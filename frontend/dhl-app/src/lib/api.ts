import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5107',
  timeout: 15000,
});

api.interceptors.response.use(
  (r) => r,
  (error) => {
    const message = error?.response?.data?.message || error.message || 'Error de red';
    return Promise.reject(new Error(message));
  }
);

export default api;


