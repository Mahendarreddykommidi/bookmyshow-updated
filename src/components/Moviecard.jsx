import { Play, PlayIcon } from "lucide-react";
import React from "react";
import { Link, useNavigate } from "react-router-dom";

const Moviecard = ({ movie, id }) => {
    const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };
  const navigate = useNavigate();
  return (
    <div className="group flex flex-col w-full bg-[#12141C] border border-white/[0.08] hover:border-white/20 rounded-xl overflow-hidden transition-all duration-200 hover:-translate-y-1">
      <Link to={`/movies/${movie.id}`} className="flex flex-col flex-1 p-3">
      
            <div className="relative overflow-hidden rounded-lg bg-[#1A1D28] mb-3">
        <img
          src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
          alt={movie.title}
          referrerPolicy="no-referrer"
          className="w-full aspect-[2/3] object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
            {/* Movie rating badge */}
        <span className="absolute top-2 left-2 bg-black/75 backdrop-blur-md text-amber-400 rounded-md text-xs font-semibold px-2 py-1 tabular-nums border border-white/10">
          ⭐ {movie.vote_average.toFixed(1)}
        </span>
      </div>
      <p className="text-sm font-semibold text-zinc-100 truncate w-full mb-1">{movie.title}</p>
      <p className="text-xs text-zinc-400 mb-3 tabular-nums">{formatDate(movie.release_date)}</p>
      <button
        onClick={() => {navigate(`/movies/${id}`),scrollTo(0,0)}}
        className="mt-auto bg-rose-600 hover:bg-rose-500 w-full text-white px-4 py-2 rounded-lg text-xs font-medium tracking-wide transition-colors duration-200 cursor-pointer"
      >
        Book now
      </button>
      </Link>

        
        
  
    </div>
  );
};

export default Moviecard;
