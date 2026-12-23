import axios from "axios";

const TMDB_API_URL = "https://api.themoviedb.org/3";
const accessToken = import.meta.env.VITE_TMDB_ACCESS_TOKEN;
const apiKey = import.meta.env.VITE_TMDB_API_KEY;

export const tmdbApi = axios.create({
  baseURL: TMDB_API_URL,
  timeout: 10000,
  headers: {
    accept: "application/json",
    ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
  },
  params: apiKey ? { api_key: apiKey } : {},
});

export const hasTmdbCredentials =
  Boolean(accessToken) || Boolean(apiKey);
