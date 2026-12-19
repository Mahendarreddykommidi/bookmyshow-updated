import React, { useContext } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { AppContext } from "../context/Appcontext";

const MyBookings = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { movie: stateMovie, theatre, showtime, selectedSeats, selectedTime } = location.state || {};

  const {
    popular = [],
    nowPlaying = [],
    upcoming = [],
  } = useContext(AppContext);

  // Fallback: find movie by id from context if not in state
  const moviedata =
    stateMovie ||
    popular.find((m) => String(m.id) === id) ||
    nowPlaying.find((m) => String(m.id) === id) ||
    upcoming.find((m) => String(m.id) === id);

  

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#090A0F] px-4 py-12">
      <div className="bg-[#12141C] border border-white/[0.1] p-8 rounded-2xl shadow-2xl max-w-md w-full">
        <h2 className="text-xs uppercase tracking-[0.2em] font-semibold mb-2 text-center text-rose-400">
          Booking Details
        </h2>
        <div className="mb-4">
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-center mb-6 text-white">
            {moviedata ? moviedata.title : "Movie not found"}
          </h1>
          {theatre && showtime ? (
            <div className="space-y-3 text-sm text-zinc-300 border-t border-b border-dashed border-white/15 py-5 my-4 tabular-nums">
              <div className="flex justify-between gap-4">
                <span className="text-zinc-400">Theatre</span>
                <span className="font-medium text-white text-right">{theatre.name} ({theatre.location})</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-zinc-400">Showtime</span>
                <span className="font-medium text-white text-right">{showtime.time} ({showtime.format}, {showtime.language})</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-zinc-400">Price</span>
                <span className="font-semibold text-emerald-400">₹{showtime.price}</span>
              </div>
              {selectedSeats && selectedSeats.length > 0 && (
                <div className="flex justify-between gap-4">
                  <span className="text-zinc-400">Selected Seats</span>
                  <span className="font-semibold text-white text-right">{selectedSeats.join(", ")}</span>
                </div>
              )}
              {selectedTime && (
                <div className="flex justify-between gap-4">
                  <span className="text-zinc-400">Selected Time</span>
                  <span className="font-medium text-white">{selectedTime}</span>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center text-sm text-zinc-400 py-6 border-t border-b border-dashed border-white/15">
              No booking details found.
            </div>
          )}
        </div>
        <button
          className="mt-6 w-full bg-rose-600 hover:bg-rose-500 text-white text-sm font-medium py-3 rounded-xl transition-colors duration-200 cursor-pointer"
          onClick={() => navigate("/")}
        >
          Book Another
        </button>
      </div>
    </div>
  );
};

export default MyBookings;
