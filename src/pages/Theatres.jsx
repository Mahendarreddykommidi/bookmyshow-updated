import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AppContext } from "../context/Appcontext";
import { useContext } from "react";
import { MapPin } from "lucide-react";

export const mockTheaters = [
  {
    id: "1",
    name: "PVR Cinemas",
    location: "Phoenix MarketCity",
    distance: "2.1 km",
    amenities: ["Parking", "Food Court", "M-Ticket"],
  },
  {
    id: "2",
    name: "INOX",
    location: "Forum Mall",
    distance: "3.5 km",
    amenities: ["Parking", "Food Court", "Wheelchair Accessible"],
  },
  {
    id: "3",
    name: "Cinepolis",
    location: "Nexus Mall",
    distance: "4.2 km",
    amenities: ["Parking", "Food Court", "IMAX"],
  },
];

export const mockShowtimes = [
  {
    id: "1",
    time: "10:30 AM",
    price: 150,
    format: "2D",
    language: "English",
    availableSeats: 120,
  },
  {
    id: "2",
    time: "1:45 PM",
    price: 200,
    format: "3D",
    language: "English",
    availableSeats: 85,
  },
  {
    id: "3",
    time: "4:30 PM",
    price: 180,
    format: "2D",
    language: "Hindi",
    availableSeats: 92,
  },
  {
    id: "4",
    time: "7:15 PM",
    price: 250,
    format: "IMAX",
    language: "English",
    availableSeats: 45,
  },
  {
    id: "5",
    time: "10:00 PM",
    price: 200,
    format: "2D",
    language: "English",
    availableSeats: 110,
  },
];

const Theatres = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    popular = [],
    nowPlaying = [],
    upcoming = [],
  } = useContext(AppContext);

  // Find the movie by id
  const movie =
    popular.find((m) => String(m.id) === id) ||
    nowPlaying.find((m) => String(m.id) === id) ||
    upcoming.find((m) => String(m.id) === id);

  return (
    <div className="min-h-screen bg-[#090A0F] py-12 px-6 md:px-16 lg:px-24">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-center mb-3 text-white">
          {movie ? movie.title : "Select a Movie"}
        </h1>
        <h2 className="text-sm font-medium uppercase tracking-widest mb-8 text-zinc-400 text-center">
          Available Theatres
        </h2>
        <div className="space-y-6">
          {mockTheaters.map((theatre, tIndex) => (
            <div
              key={tIndex}
              className="bg-[#12141C] border border-white/[0.08] rounded-2xl p-6 md:p-8"
            >
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-5 border-b border-white/[0.07]">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-xl font-semibold text-white mr-2">{theatre.name}</h3>
                  <span className="flex items-center text-zinc-400 text-sm">
                    <MapPin className="h-4 w-4 mr-1 text-rose-500" />
                    {theatre.location}
                  </span>
                  <span className="mx-1.5 text-zinc-600">•</span>
                  <span className="text-zinc-400 text-sm tabular-nums">{theatre.distance}</span>
                </div>
                <div className="flex gap-2 flex-wrap">
                  {theatre.amenities.map((amenity, aIndex) => (
                    <span
                      key={aIndex}
                      className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-2.5 py-1 rounded-md text-xs font-medium"
                    >
                      {amenity}
                    </span>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mt-6">
                {mockShowtimes.map((showtime, sIndex) => (
                  <div
                    key={sIndex}
                    className="group bg-[#181B26] hover:bg-[#1F2333] border border-white/[0.08] hover:border-rose-500/60 rounded-xl p-4 flex flex-col items-center transition-all duration-200 cursor-pointer"
                    onClick={() =>
                      navigate(
                        `/seatlayout/${movie?.id}/${theatre.id}/${showtime.id}`,
                        { state: { movie, theatre, showtime } }
                      )
                    }
                  >
                    <p className="text-base font-semibold text-white group-hover:text-rose-400 transition-colors mb-1 tabular-nums">{showtime.time}</p>
                    <p className="text-xs font-medium text-zinc-400">{showtime.format}</p>
                    <p className="text-xs text-zinc-500 mb-3">{showtime.language}</p>
                    <p className="text-emerald-400 font-semibold text-base mb-1 tabular-nums">
                      ₹{showtime.price}
                    </p>
                    <p className="text-xs text-zinc-500 tabular-nums">{showtime.availableSeats} seats</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Theatres;
