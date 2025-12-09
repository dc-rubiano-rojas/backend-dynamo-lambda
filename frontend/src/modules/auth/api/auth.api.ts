import axiosClient from "@/core/config/axiosClient";

export const registerApi = async (name: string, email: string, password: string) => {
  const res = await axiosClient.post('/register', { name, email, password });
  return res.data;
};

export const loginApi = async (email: string, password: string) => {
  const res = await axiosClient.post('/login', { email, password });
  console.log('====================================');
  console.log('res loginApi: ', res);
  console.log('====================================');
  return res.data;
};
