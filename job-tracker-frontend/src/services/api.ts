import axios from 'axios';

// Create an Axios instance pointing to your backend
const API = axios.create({
  baseURL: 'https://job-tracker-backend-six-swart.vercel.app' 
});



// Automatically attach the JWT token to every request if it exists
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default API;