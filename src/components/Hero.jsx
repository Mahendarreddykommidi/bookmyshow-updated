import React, { useContext, useState, useEffect } from "react";
import { AppContext } from "../context/Appcontext";

const Hero = () => {
  const { popular = [] } = useContext(AppContext);
  const [current, setCurrent] = useState(0);

  // Auto-slide every 4 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % Math.min(popular.length, 5));
    }, 4000);
    return () => clearInterval(interval);
  }, [popular.length]);

  if (!popular.length) {
    return (
      <div className="h-[460px] md:h-[580px] flex items-center justify-center bg-[#0D0F17] border-b border-white/[0.06] text-zinc-400 text-base font-medium tracking-wide mb-14">
        Loading...
      </div>
    );
  }

  const movies = popular.slice(0, 5);
  const movie = movies[current];

  return (
    <div className="relative w-full h-[460px] md:h-[580px] overflow-hidden mb-14 bg-[#090A0F] border-b border-white/[0.06]">
      <img
        src={`https://image.tmdb.org/t/p/original${movie.backdrop_path}`}
        alt={movie.title}
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover object-center transition-all duration-700 scale-[1.01]"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#090A0F] via-[#090A0F]/65 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#090A0F] via-transparent to-black/30" />
      <div className="absolute inset-x-0 bottom-14 md:bottom-16 px-6 md:px-16 lg:px-24 z-10 max-w-4xl">
        <div className="space-y-4">
          <div className="flex items-center gap-3 text-xs md:text-sm font-medium text-zinc-300 tabular-nums">
            <span className="text-amber-400 font-semibold">
              ⭐ {movie.vote_average}
            </span>
            <span aria-hidden="true" className="text-zinc-500">·</span>
            <span>{movie.release_date}</span>
          </div>
          <h2 className="text-3xl md:text-5xl lg:text-6xl font-semibold tracking-tight text-white leading-[1.08] drop-shadow-md">
            {movie.title}
          </h2>
          <p className="text-sm md:text-base text-zinc-300/95 line-clamp-3 max-w-2xl leading-relaxed">
            {movie.overview}
          </p>
          <div className="pt-2">
            <button className="bg-rose-600 hover:bg-rose-500 text-white px-7 py-3 rounded-lg text-sm font-medium tracking-wide shadow-lg shadow-rose-950/50 transition-all duration-200 cursor-pointer">
              Book Now
            </button>
          </div>
        </div>
      </div>
      {/* Carousel dots */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex items-center gap-2 z-20">
        {movies.map((_, idx) => (
          <button
            key={idx}
            className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
              current === idx ? "w-8 bg-rose-500" : "w-2 bg-white/35 hover:bg-white/60"
            }`}
            onClick={() => setCurrent(idx)}
            aria-label={`Go to slide ${idx + 1}`}
          />
        ))}
      </div>
    </div>
  );
};

export default Hero;