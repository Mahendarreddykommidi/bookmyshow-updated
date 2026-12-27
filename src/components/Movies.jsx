import React, { useContext } from "react";
import Moviecard from "../components/Moviecard";
import { AppContext } from "../context/Appcontext";

const Movies = () => {
  const {
    popular = [],
    nowPlaying = [],
    upcoming = [],
    error,
  } = useContext(AppContext) || {};

  return (
    <div className="space-y-16 px-4 sm:px-8 md:px-16 lg:px-24 pb-16">
      <section className="max-w-7xl mx-auto space-y-14">
        {error && (
          <p role="alert" className="text-sm text-rose-300">
            {error}
          </p>
        )}
        <div>
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-white mb-6 pb-3 border-b border-white/[0.08]">Popular Movies</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5 md:gap-6">
            {popular.slice(0, 6).map((movie) => (
              <div key={movie.id} className="w-full flex">
                <Moviecard id={movie.id} movie={movie} />
              </div>
            ))}
          </div>
        </div>
        <section>
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-white mb-6 pb-3 border-b border-white/[0.08]">Now Playing</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5 md:gap-6">
            {nowPlaying.slice(0, 6).map((movie) => (
              <div key={movie.id} className="w-full flex">
                <Moviecard id={movie.id} movie={movie} />
              </div>
            ))}
          </div>
        </section>
        <section>
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-white mb-6 pb-3 border-b border-white/[0.08]">Upcoming Movies</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5 md:gap-6">
            {upcoming.slice(0, 6).map((movie) => (
              <div key={movie.id} className="w-full flex">
                <Moviecard id={movie.id} movie={movie} />
              </div>
            ))}
          </div>
        </section>
      </section>
    </div>
  );
};

export default Movies;
