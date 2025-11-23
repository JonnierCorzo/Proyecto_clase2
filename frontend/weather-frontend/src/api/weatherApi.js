import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_URL,
});

export const fetchWeatherByCity = async (city) => {
  const res = await api.get("/weather/", { params: { q: city } });
  return res.data;
};
export const fetchCitySuggestions = async (query) => {
  const res = await api.get("/geo/", { params: { q: query } });
  return res.data;
};