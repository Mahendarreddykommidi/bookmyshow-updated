import React, { useContext, useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import { AppContext } from "../context/Appcontext";
import { useAuth } from "../context/AuthContext";

const BookingCard = ({
  bookingId,
  moviedata,
  theatre,
  showtime,
  selectedSeats,
  selectedTime,
  userDetails,
  paymentMethod,
  paymentStatus,
  totalAmount,
  bookedAt,
}) => (
  <div className="bg-[#12141C] border border-white/[0.1] p-6 sm:p-8 rounded-2xl shadow-2xl w-full">
    <div className="flex items-center justify-center gap-2 mb-2">
      <h2 className="text-xs uppercase tracking-[0.2em] font-semibold text-rose-400">
        Booking Details
      </h2>
      {paymentStatus === "Paid" && (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-semibold uppercase tracking-wide text-emerald-400">
          <CheckCircle2 size={11} />
          Paid
        </span>
      )}
    </div>
    <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-center mb-1 text-white">
      {moviedata ? moviedata.title : "Movie not found"}
    </h1>
    {bookingId && (
      <p className="text-center text-xs text-zinc-400 mb-5 tabular-nums">
        Booking ID: <span className="text-zinc-200 font-medium">{bookingId}</span>
      </p>
    )}
    {!bookingId && <div className="mb-5" />}

    {theatre && showtime ? (
      <div className="space-y-3 text-sm text-zinc-300 border-t border-b border-dashed border-white/15 py-5 my-2 tabular-nums">
        <div className="flex justify-between gap-4">
          <span className="text-zinc-400">Theatre</span>
          <span className="font-medium text-white text-right">
            {theatre.name} ({theatre.location})
          </span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-zinc-400">Showtime</span>
          <span className="font-medium text-white text-right">
            {showtime.time} ({showtime.format}, {showtime.language})
          </span>
        </div>
        {selectedSeats && selectedSeats.length > 0 && (
          <div className="flex justify-between gap-4">
            <span className="text-zinc-400">Selected Seats</span>
            <span className="font-semibold text-white text-right">
              {selectedSeats.join(", ")}
            </span>
          </div>
        )}
        {selectedTime && (
          <div className="flex justify-between gap-4">
            <span className="text-zinc-400">Selected Time</span>
            <span className="font-medium text-white">{selectedTime}</span>
          </div>
        )}

        {userDetails && (
          <div className="pt-3 mt-3 border-t border-white/[0.07] space-y-2">
            <div className="flex justify-between gap-4">
              <span className="text-zinc-400">Booked By</span>
              <span className="font-medium text-white text-right">
                {userDetails.fullName}
              </span>
            </div>
            {userDetails.email && (
              <div className="flex justify-between gap-4">
                <span className="text-zinc-400">Email</span>
                <span className="font-medium text-zinc-200 text-right truncate max-w-[220px]">
                  {userDetails.email}
                </span>
              </div>
            )}
            {userDetails.phone && (
              <div className="flex justify-between gap-4">
                <span className="text-zinc-400">Phone</span>
                <span className="font-medium text-zinc-200 text-right">
                  {userDetails.phone}
                </span>
              </div>
            )}
          </div>
        )}

        <div className="pt-3 mt-3 border-t border-white/[0.07] space-y-2">
          {paymentMethod && (
            <div className="flex justify-between gap-4">
              <span className="text-zinc-400">Payment Method</span>
              <span className="font-medium text-zinc-200 text-right">{paymentMethod}</span>
            </div>
          )}
          <div className="flex justify-between gap-4">
            <span className="text-zinc-400">
              {typeof totalAmount === "number" ? "Total Paid" : "Ticket Price"}
            </span>
            <span className="font-semibold text-emerald-400">
              ₹{typeof totalAmount === "number" ? totalAmount : showtime.price}
            </span>
          </div>
          {bookedAt && (
            <div className="flex justify-between gap-4">
              <span className="text-zinc-400">Booked On</span>
              <span className="font-medium text-zinc-200">
                {new Date(bookedAt).toLocaleDateString()}
              </span>
            </div>
          )}
        </div>
      </div>
    ) : (
      <div className="text-center text-sm text-zinc-400 py-6 border-t border-b border-dashed border-white/15">
        No booking details found.
      </div>
    )}
  </div>
);

const MyBookings = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, getBookings, saveBooking } = useAuth();
  const {
    bookingId,
    movie: stateMovie,
    theatre,
    showtime,
    selectedSeats,
    selectedTime,
    userDetails,
    paymentMethod,
    paymentStatus,
    totalAmount,
    bookedAt,
  } = location.state || {};

  const {
    popular = [],
    nowPlaying = [],
    upcoming = [],
  } = useContext(AppContext);

  const [savedBookings, setSavedBookings] = useState([]);

  // Fallback: find movie by id from context if not in state
  const moviedata =
    stateMovie ||
    (id
      ? popular.find((m) => String(m.id) === id) ||
        nowPlaying.find((m) => String(m.id) === id) ||
        upcoming.find((m) => String(m.id) === id)
      : null);

  useEffect(() => {
    if (theatre && showtime && (stateMovie || moviedata)) {
      saveBooking({
        bookingId,
        movie: stateMovie || moviedata,
        theatre,
        showtime,
        selectedSeats,
        selectedTime,
        userDetails,
        paymentMethod,
        paymentStatus,
        totalAmount,
        bookedAt,
      });
    }
    setSavedBookings(getBookings());
  }, [
    bookingId,
    theatre,
    showtime,
    stateMovie,
    moviedata,
    selectedSeats,
    selectedTime,
    userDetails,
    paymentMethod,
    paymentStatus,
    totalAmount,
    bookedAt,
    saveBooking,
    getBookings,
  ]);

  const hasCurrentBooking = Boolean(theatre && showtime);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#090A0F] px-4 py-12">
      <div className="max-w-md w-full space-y-6">
        {hasCurrentBooking ? (
          <BookingCard
            bookingId={bookingId}
            moviedata={moviedata}
            theatre={theatre}
            showtime={showtime}
            selectedSeats={selectedSeats}
            selectedTime={selectedTime}
            userDetails={userDetails}
            paymentMethod={paymentMethod}
            paymentStatus={paymentStatus}
            totalAmount={totalAmount}
            bookedAt={bookedAt}
          />
        ) : savedBookings.length > 0 ? (
          <>
            <div className="text-center">
              <p className="text-xs uppercase tracking-[0.2em] font-semibold text-rose-400">
                {user?.name}&apos;s Tickets
              </p>
              <h1 className="mt-1 text-2xl md:text-3xl font-semibold tracking-tight text-white">
                My Bookings
              </h1>
            </div>
            <div className="space-y-5">
              {savedBookings.map((booking) => (
                <BookingCard
                  key={booking.id}
                  bookingId={booking.bookingId}
                  moviedata={booking.movie}
                  theatre={booking.theatre}
                  showtime={booking.showtime}
                  selectedSeats={booking.selectedSeats}
                  selectedTime={booking.selectedTime}
                  userDetails={booking.userDetails}
                  paymentMethod={booking.paymentMethod}
                  paymentStatus={booking.paymentStatus}
                  totalAmount={booking.totalAmount}
                  bookedAt={booking.bookedAt}
                />
              ))}
            </div>
          </>
        ) : (
          <BookingCard
            moviedata={moviedata}
            theatre={null}
            showtime={null}
            selectedSeats={[]}
            selectedTime={null}
          />
        )}

        <button
          className="w-full bg-rose-600 hover:bg-rose-500 text-white text-sm font-medium py-3 rounded-xl transition-colors duration-200 cursor-pointer"
          onClick={() => navigate("/")}
        >
          Book Another
        </button>
      </div>
    </div>
  );
};

export default MyBookings;
