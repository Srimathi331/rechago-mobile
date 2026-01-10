import axios from "axios";
import {BASE_URL} from "../config";
const API = axios.create({
  baseURL: BASE_URL, // your backend URL
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach token automatically
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default API;
