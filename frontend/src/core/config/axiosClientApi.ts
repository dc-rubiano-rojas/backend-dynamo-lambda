import axios from 'axios';

const axiosClientApi = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
});

axiosClientApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('token') ? localStorage.getItem('token') : null;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default axiosClientApi;
