import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3000/api', // Ton backend
});

// Intercepteur : Ajoute le token automatiquement à CHAQUE requête
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Intercepteur : Gère les erreurs globales (ex: Token expiré)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Si non autorisé, on nettoie et on redirige (sauf si on est déjà sur login)
      if (window.location.pathname !== '/login') {
        localStorage.clear();
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;