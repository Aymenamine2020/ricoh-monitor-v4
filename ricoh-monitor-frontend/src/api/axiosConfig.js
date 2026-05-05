import axios from 'axios';

// API principale (authentification, utilisateurs) - Port 8081
export const apiAuth = axios.create({
  baseURL: 'http://localhost:8081/api', // Backend principal (auth)
  headers: {
    'Content-Type': 'application/json',
  },
});

// API Agent SNMP (données imprimantes) - Port 8084
export const apiPrinters = axios.create({
  baseURL: 'http://localhost:8084/api', // Agent SNMP (printers)
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur pour ajouter le token aux requêtes auth
apiAuth.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Intercepteur pour ajouter le token aux requêtes printers
apiPrinters.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Export par défaut pour compatibilité (utilise l'API printers pour les données)
export default apiPrinters;
