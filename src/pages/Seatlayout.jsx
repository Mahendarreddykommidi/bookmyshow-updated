import { ArrowRight, Theater } from 'lucide-react';
import React, { useContext, useState } from 'react'
import toast from 'react-hot-toast';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { AppContext } from '../context/Appcontext';

const Seatlayout = () => {
  const [selectedTime, setSelectedTime] = useState(null);
  const [selectedSeats, Setselectedseats] = useState([]);
  const {movieId}=useParams()
  console.log(movieId)
    const {
    popular = [],
    nowPlaying = [],
    upcoming = [],
  } = useContext(AppContext);
const navigate=useNavigate()
const location = useLocation();

  // Get theatre and showtime from navigation state
  const { theatre, showtime } = location.state || {};

  const handleSeatclick = (seatId) => {
    if (!selectedTime) {
      return toast.error("please slect time first");
    }
    if (!selectedSeats.includes(seatId) && selectedSeats.length > 4) {
      return toast.error("please select seats less than 5");
    }
    Setselectedseats((prev) =>
      prev.includes(seatId) ? prev.filter((seat) => seat !== seatId) : [...prev, seatId]
    );
  };

    const movie =
    popular.find((m) => String(m.id) === movieId) ||
    nowPlaying.find((m) => String(m.id) ===movieId) ||
    upcoming.find((m) => String(m.id) === movieId);
    
  const renderseats = (row, count = 9) => {
    return (
      <div key={row} className="flex gap-2 mt-2">
        <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
          {Array.from({ length: count }, (_, i) => {
            const seatId = `${row}${i + 1}`;
            return (
              <button
                onClick={() => handleSeatclick(seatId)}
                key={seatId}
                className={`h-8 w-8 sm:h-9 sm:w-9 rounded-t-lg rounded-b-sm text-[11px] font-medium border cursor-pointer transition-all duration-150 tabular-nums
                  ${selectedSeats.includes(seatId) ? "bg-emerald-500 text-white border-emerald-400 shadow-md shadow-emerald-950/60 scale-105" : "bg-[#191D2A] text-zinc-300 border-white/15 hover:border-rose-400/70 hover:text-white"}
                `}
              >
                {seatId}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

   const groupRows = [["A", "B"], ["C", "D"], ["E", "F"], ["G", "H"], ["I", "J"]];
   const dummyTimes = [
    "10:00 AM",
    "12:30 PM",
    "3:00 PM",
    "5:30 PM",
    "8:00 PM"
  ];

  return (
    <div className="min-h-screen bg-[#090A0F] text-zinc-100 py-10 px-4 md:px-12 pb-20">
      <div className="max-w-5xl mx-auto flex flex-col space-y-3">
        <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-center pt-2 text-white">Select your seat</h1>
        <h1 className='flex items-center justify-center mb-6 font-semibold text-rose-400 text-xl md:text-2xl'>{movie ? movie.title : "Movie not found"}</h1>
        {/* Time selection */}
        <div className="flex flex-wrap items-center justify-center gap-3 mb-8 px-4 md:px-16">
          {dummyTimes.map((time) => (
            <button
              key={time}
              onClick={() => setSelectedTime(time)}
              className={`px-5 py-2.5 rounded-lg border transition-all duration-200 text-sm font-medium cursor-pointer tabular-nums whitespace-nowrap shrink-0
                ${selectedTime === time ? "bg-rose-600 text-white border-rose-500 shadow-lg shadow-rose-950/50" : "bg-[#141722] text-zinc-300 border-white/10 hover:border-white/25 hover:text-white"}
              `}
            >
              {time}
            </button>
          ))}
        </div>
       
       
        <p className="w-full max-w-xl mx-auto text-center text-xs tracking-[0.35em] text-zinc-400 py-3 border-t-2 border-rose-500/70 rounded-t-[50%] bg-gradient-to-b from-rose-500/10 to-transparent mb-4">SCREEN SIDE</p>

        <div className="flex flex-col items-center mt-6 text-xs text-zinc-300 px-2 sm:px-6 md:px-12 overflow-x-auto">
          <div className="grid grid-cols-1 gap-2 mb-8">{groupRows[0]?.map((row) => renderseats(row))}
            
          </div>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
            {groupRows.slice(1).map((group,idx)=>(
              <div key={idx} className="space-y-1">
                {group.map(row=>renderseats(row))}
              </div>
            ))}

          </div>
          </div>
          </div>
                 <div className="flex items-center justify-center mt-14">
          <button
            onClick={() =>
              navigate(`/mybookings/${movie?.id}`, {
                state: {
                  movie,
                  theatre,
                  showtime,
                  selectedSeats,
                  selectedTime,
                },
              })
            }
            className={`flex items-center gap-2.5 px-8 py-3.5 text-sm font-medium rounded-xl transition-all duration-200
              ${selectedSeats.length === 0
                ? "bg-zinc-800 text-zinc-500 border border-white/[0.06] cursor-not-allowed"
                : "bg-rose-600 text-white hover:bg-rose-500 shadow-lg shadow-rose-950/50 cursor-pointer"}
            `}
            disabled={selectedSeats.length === 0}
          >
            Proceed to checkout <span className="flex items-center"><ArrowRight strokeWidth={2.5} className="w-4 h-4" /></span>
          </button>
        </div>
    </div>
  )
}

export default Seatlayout