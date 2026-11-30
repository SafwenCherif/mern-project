import axios from 'axios';

// 1. ONE Axios instance for the whole app. Components never write the base URL.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
});

// 2. REQUEST interceptor: runs before every request and attaches the JWT.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('clubhub_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 3. RESPONSE interceptor: runs after every response. On 401 the session is over.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // A wrong password also returns 401, but that is not an expired session.
    const isLoginCall = error.config && error.config.url === '/auth/login';
    if (error.response && error.response.status === 401 && !isLoginCall) {
      localStorage.removeItem('clubhub_token');
      localStorage.removeItem('clubhub_user');
      window.location.href = '/login';
    }
    // Pass the error on, so the component's catch block can still show a message.
    return Promise.reject(error);
  }
);

export default api;
