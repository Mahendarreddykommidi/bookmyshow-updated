import React, { useContext, useEffect, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import { AppContext } from "../context/Appcontext";
import Moviecard from "../components/Moviecard";
import { hasTmdbCredentials, tmdbApi } from "../utils/api";

const Moviedetails = () => {
  const { id } = useParams();
  const location = useLocation();
  const {
    popular = [],
    nowPlaying = [],
    upcoming = [],
  } = useContext(AppContext);

  // Find the movie from context or navigation state (for search results)
  const contextMovie =
    popular.find((m) => String(m.id) === id) ||
    nowPlaying.find((m) => String(m.id) === id) ||
    upcoming.find((m) => String(m.id) === id) ||
    (String(location.state?.movie?.id) === id ? location.state.movie : null);

  const [fetchedMovie, setFetchedMovie] = useState(null);
  const [loadingMovie, setLoadingMovie] = useState(false);

  useEffect(() => {
    if (contextMovie || !id || !hasTmdbCredentials) {
      setFetchedMovie(null);
      setLoadingMovie(false);
      return;
    }

    let cancelled = false;
    const loadMovie = async () => {
      try {
        setLoadingMovie(true);
        const res = await tmdbApi.get(`/movie/${id}`, {
          params: { language: "en-US" },
        });
        if (!cancelled) setFetchedMovie(res.data);
      } catch {
        if (!cancelled) setFetchedMovie(null);
      } finally {
        if (!cancelled) setLoadingMovie(false);
      }
    };
    loadMovie();

    return () => {
      cancelled = true;
    };
  }, [contextMovie, id]);

  const movie = contextMovie || fetchedMovie;

  if (loadingMovie) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-[#090A0F] text-base text-zinc-400">
        Loading movie details...
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-[#090A0F] text-base text-zinc-400">
        Movie not found.
      </div>
    );
  }
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div className="bg-[#090A0F] min-h-screen pb-16">
      <div
        className="min-h-[58vh] flex items-center justify-center py-14 px-6 md:px-16 bg-[#090A0F]/80 bg-blend-multiply border-b border-white/[0.08]"
        style={
          movie.backdrop_path
            ? {
                backgroundImage: ` url(https://image.tmdb.org/t/p/original${movie.backdrop_path})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
                backgroundRepeat: "no-repeat",
              }
            : {}
        }
      >
        <div className="flex flex-col md:flex-row items-center gap-10 max-w-7xl w-full py-4">
          <img
            src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
            alt={movie.title}
            referrerPolicy="no-referrer"
            className="rounded-xl w-64 md:w-72 aspect-[2/3] object-cover shadow-2xl ring-1 ring-white/15 shrink-0"
          />
          <div className="flex flex-col items-center md:items-start text-center md:text-left gap-4 w-full text-white">
            <h1 className="text-3xl md:text-5xl font-semibold tracking-tight text-white leading-tight">
              {movie.title}
            </h1>
            <p className="text-sm md:text-base text-zinc-300 tabular-nums">
              {formatDate(movie.release_date)} &bull; ⭐ {movie.vote_average} /
              10
            </p>
            <p className="text-base md:text-lg text-zinc-300/95 max-w-2xl leading-relaxed">{movie.overview}</p>
            <div className="flex flex-wrap gap-2 mb-2">
              {movie.genre_ids &&
                movie.genre_ids.map((genre, idx) => (
                  <span
                    key={idx}
                    className="bg-white/[0.06] border border-white/15 text-zinc-300 px-3 py-1 rounded-md text-xs font-medium tabular-nums"
                  >
                    {genre}
                  </span>
                ))}
            </div>
            <button
              onClick={() => (window.location.href = `/theatres/${id}`)}
              className="bg-rose-600 hover:bg-rose-500 text-white font-medium text-sm px-8 py-3 rounded-lg shadow-lg shadow-rose-950/50 transition-colors duration-200 cursor-pointer"
            >
              Book Now
            </button>
          </div>
        </div>
      </div>
      <section className="max-w-7xl mx-auto py-14 px-6 md:px-16">
        <h2 className="text-2xl font-semibold tracking-tight text-white mb-6 pb-3 border-b border-white/[0.08]">Upcoming Movies</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
          {upcoming.slice(0, 4).map((movie) => (
            <div key={movie.id} className="w-full flex">
              <Moviecard id={movie.id} movie={movie} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Moviedetails;
