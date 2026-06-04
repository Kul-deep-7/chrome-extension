import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

export const getReport = async () => {
  const { data } = await api.get("/report");
  return data.data; // { totalTime, topSites }
};

export const saveUsage = async (website, duration) => {
  const { data } = await api.post("/usage", { website, duration });
  return data;
};

export default api;
