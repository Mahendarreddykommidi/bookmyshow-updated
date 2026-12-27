import React, { createContext, useContext, useState, useEffect } from "react";
import { hasTmdbCredentials, tmdbApi } from "../utils/api";

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [popular, setPopular] = useState([]);
  const [nowPlaying, setNowPlaying] = useState([]);
  const [upcoming, setUpcoming] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      setError(null);
      if (!hasTmdbCredentials) {
        setError(
          "TMDB credentials are not configured. Set VITE_TMDB_ACCESS_TOKEN or VITE_TMDB_API_KEY in your environment and rebuild the app."
        );
        setLoading(false);
        return;
      }

      try {
        const params = { language: "en-US", page: 1 };
        const [popularRes, nowPlayingRes, upcomingRes] = await Promise.all([
          tmdbApi.get("/movie/popular", { params }),
          tmdbApi.get("/movie/now_playing", { params }),
          tmdbApi.get("/movie/upcoming", { params }),
        ]);
        setPopular(popularRes.data.results);
        setNowPlaying(nowPlayingRes.data.results);
        setUpcoming(upcomingRes.data.results);
      } catch (err) {
        console.error(err);
        setError("Failed to fetch movies. Please try again later.");
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  return (
    <AppContext.Provider value={{ popular, nowPlaying, upcoming, loading, error }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => useContext(AppContext);
export { AppContext };
