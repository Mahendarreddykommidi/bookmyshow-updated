import React, { useContext, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Building2,
  CreditCard,
  Film,
  Info,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Smartphone,
  Ticket,
  User,
  Wallet,
} from "lucide-react";
import toast from "react-hot-toast";
import { AppContext } from "../context/Appcontext";
import { useAuth } from "../context/AuthContext";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phoneRegex = /^[6-9]\d{9}$/;
const upiRegex = /^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/;

const BANKS = [
  "HDFC Bank",
  "ICICI Bank",
  "State Bank of India",
  "Axis Bank",
  "Kotak Mahindra Bank",
  "Yes Bank",
];

const WALLETS = ["Paytm Wallet", "PhonePe Wallet", "Amazon Pay", "MobiKwik"];

const PAYMENT_METHODS = [
  { id: "upi", label: "UPI", icon: Smartphone, hint: "GPay, PhonePe, Paytm" },
  { id: "card", label: "Card", icon: CreditCard, hint: "Credit / Debit" },
  { id: "netbanking", label: "Net Banking", icon: Building2, hint: "Major banks" },
  { id: "wallet", label: "Wallet", icon: Wallet, hint: "Fast checkout" },
];

const formatCardNumber = (value) =>
  value
    .replace(/\D/g, "")
    .slice(0, 16)
    .replace(/(\d{4})(?=\d)/g, "$1 ");

const formatExpiry = (value) => {
  const digits = value.replace(/\D/g, "").slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
};

const generateBookingId = () => {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i += 1) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return `BMS-${Date.now().toString(36).slice(-4).toUpperCase()}${code}`;
};

const Payment = () => {
  const { movieId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, saveBooking } = useAuth();
  const { popular = [], nowPlaying = [], upcoming = [] } = useContext(AppContext);

  const {
    movie: stateMovie,
    theatre,
    showtime,
    selectedSeats = [],
    selectedTime,
  } = location.state || {};

  const movie =
    stateMovie ||
    popular.find((m) => String(m.id) === movieId) ||
    nowPlaying.find((m) => String(m.id) === movieId) ||
    upcoming.find((m) => String(m.id) === movieId);

  // User details (pre-filled from signed-in account)
  const [fullName, setFullName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [phone, setPhone] = useState("");

  // Payment method state
  const [paymentMethod, setPaymentMethod] = useState("upi");
  const [upiId, setUpiId] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardName, setCardName] = useState(user?.name || "");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [selectedBank, setSelectedBank] = useState(BANKS[0]);
  const [selectedWallet, setSelectedWallet] = useState(WALLETS[0]);

  const [errors, setErrors] = useState({});
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (user?.name && !fullName) setFullName(user.name);
    if (user?.email && !email) setEmail(user.email);
    if (user?.name && !cardName) setCardName(user.name);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const pricing = useMemo(() => {
    const unitPrice = Number(showtime?.price) || 0;
    const seatCount = selectedSeats.length;
    const ticketSubtotal = unitPrice * seatCount;
    const convenienceFee = seatCount * 25;
    const gst = Math.round(convenienceFee * 0.18);
    const totalAmount = ticketSubtotal + convenienceFee + gst;
    return { unitPrice, seatCount, ticketSubtotal, convenienceFee, gst, totalAmount };
  }, [showtime, selectedSeats.length]);

  const clearError = (key) => {
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: "" }));
    }
  };

  const validate = () => {
    const nextErrors = {};

    if (fullName.trim().length < 2) {
      nextErrors.fullName = "Enter your full name (at least 2 characters).";
    }
    if (!emailRegex.test(email.trim())) {
      nextErrors.email = "Enter a valid email address.";
    }
    const cleanPhone = phone.replace(/\D/g, "");
    if (!phoneRegex.test(cleanPhone)) {
      nextErrors.phone = "Enter a valid 10-digit mobile number.";
    }

    if (paymentMethod === "upi") {
      if (!upiRegex.test(upiId.trim())) {
        nextErrors.upiId = "Enter a valid UPI ID (e.g., name@okaxis).";
      }
    } else if (paymentMethod === "card") {
      const digits = cardNumber.replace(/\D/g, "");
      if (digits.length !== 16) {
        nextErrors.cardNumber = "Enter a valid 16-digit card number.";
      }
      if (cardName.trim().length < 2) {
        nextErrors.cardName = "Enter the name printed on the card.";
      }
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(cardExpiry)) {
        nextErrors.cardExpiry = "Use MM/YY format.";
      } else {
        const [mm, yy] = cardExpiry.split("/").map(Number);
        const now = new Date();
        const currentYear = now.getFullYear() % 100;
        const currentMonth = now.getMonth() + 1;
        if (yy < currentYear || (yy === currentYear && mm < currentMonth)) {
          nextErrors.cardExpiry = "Card has expired.";
        }
      }
      if (!/^\d{3,4}$/.test(cardCvv)) {
        nextErrors.cardCvv = "Enter 3 or 4 digits.";
      }
    } else if (paymentMethod === "netbanking" && !selectedBank) {
      nextErrors.selectedBank = "Select a bank.";
    } else if (paymentMethod === "wallet" && !selectedWallet) {
      nextErrors.selectedWallet = "Select a wallet.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const getPaymentSummaryLabel = () => {
    if (paymentMethod === "upi") return `UPI (${upiId.trim()})`;
    if (paymentMethod === "card") {
      const last4 = cardNumber.replace(/\D/g, "").slice(-4);
      return `Card ending in ${last4}`;
    }
    if (paymentMethod === "netbanking") return `Net Banking (${selectedBank})`;
    return `Wallet (${selectedWallet})`;
  };

  const handlePay = async (e) => {
    e.preventDefault();
    if (!validate()) {
      toast.error("Please fix the highlighted fields to continue.");
      return;
    }

    setProcessing(true);
    await new Promise((resolve) => setTimeout(resolve, 1200));

    const bookingId = generateBookingId();
    const paidAt = new Date().toISOString();
    const userDetails = {
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      phone: `+91 ${phone.replace(/\D/g, "")}`,
    };
    const paymentLabel = getPaymentSummaryLabel();

    // Never store raw card number / CVV anywhere
    const bookingPayload = {
      bookingId,
      movie,
      theatre,
      showtime,
      selectedSeats,
      selectedTime: selectedTime || showtime?.time,
      userDetails,
      paymentMethod: paymentLabel,
      paymentStatus: "Paid",
      totalAmount: pricing.totalAmount,
      ticketSubtotal: pricing.ticketSubtotal,
      convenienceFee: pricing.convenienceFee,
      gst: pricing.gst,
      bookedAt: paidAt,
    };

    saveBooking(bookingPayload);
    toast.success("Payment successful! Your seats are confirmed.");
    setProcessing(false);

    navigate(`/mybookings/${movie?.id || movieId}`, {
      replace: true,
      state: bookingPayload,
    });
  };

  const inputClass = (hasError) =>
    `w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border text-sm text-zinc-100 placeholder-zinc-500 outline-none transition-colors duration-200 ${
      hasError
        ? "border-rose-500/80 focus:border-rose-500 bg-rose-500/[0.04]"
        : "border-white/[0.1] focus:border-rose-500/70 focus:bg-white/[0.06]"
    }`;

  // Empty guard if user navigates directly to /payment without selecting seats
  if (!theatre || !showtime || selectedSeats.length === 0) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-[#090A0F] px-4 py-12">
        <div className="bg-[#12141C] border border-white/[0.1] rounded-2xl p-8 max-w-md w-full text-center shadow-2xl">
          <div className="mx-auto mb-4 h-12 w-12 rounded-xl bg-rose-500/15 border border-rose-500/25 flex items-center justify-center text-rose-400">
            <Ticket size={22} />
          </div>
          <h1 className="text-xl font-semibold text-white">No seats selected</h1>
          <p className="mt-2 text-sm text-zinc-400">
            Please choose a movie, showtime, and seats before proceeding to payment.
          </p>
          <button
            type="button"
            onClick={() => navigate("/")}
            className="mt-6 w-full bg-rose-600 hover:bg-rose-500 text-white text-sm font-medium py-3 rounded-xl transition-colors cursor-pointer"
          >
            Browse Movies
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#090A0F] text-zinc-100 py-8 md:py-12 px-4 sm:px-6 md:px-12 lg:px-20 pb-20">
      <div className="max-w-6xl mx-auto">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-white transition-colors mb-2 cursor-pointer"
            >
              <ArrowLeft size={14} />
              Back to seat selection
            </button>
            <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-white">
              Complete your booking
            </h1>
            <p className="text-sm text-zinc-400 mt-1">
              Confirm your details and choose a payment method.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs font-medium text-emerald-300">
            <ShieldCheck size={15} className="text-emerald-400" />
            Protected demo checkout
          </div>
        </div>

        <form onSubmit={handlePay} noValidate className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left column: User details & Payment method */}
          <div className="lg:col-span-7 space-y-6">
            {/* Step 1: User Details */}
            <section className="bg-[#12141C] border border-white/[0.08] rounded-2xl p-6 sm:p-7">
              <div className="flex items-center gap-3 mb-5 pb-4 border-b border-white/[0.07]">
                <span className="h-7 w-7 rounded-lg bg-rose-600/20 border border-rose-500/30 text-rose-400 text-xs font-semibold flex items-center justify-center tabular-nums">
                  1
                </span>
                <div>
                  <h2 className="text-base font-semibold text-white">Contact &amp; User Details</h2>
                  <p className="text-xs text-zinc-400">
                    Your booking receipt will be linked to these details.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label htmlFor="pay-name" className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Full Name
                  </label>
                  <div className="relative">
                    <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
                    <input
                      id="pay-name"
                      type="text"
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        clearError("fullName");
                      }}
                      placeholder="Enter your full name"
                      className={`${inputClass(Boolean(errors.fullName))} pl-10`}
                    />
                  </div>
                  {errors.fullName && (
                    <p className="mt-1.5 text-xs text-rose-400">{errors.fullName}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="pay-email" className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
                    <input
                      id="pay-email"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        clearError("email");
                      }}
                      placeholder="you@example.com"
                      className={`${inputClass(Boolean(errors.email))} pl-10`}
                    />
                  </div>
                  {errors.email && (
                    <p className="mt-1.5 text-xs text-rose-400">{errors.email}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="pay-phone" className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Mobile Number
                  </label>
                  <div className="relative flex">
                    <span className="inline-flex items-center gap-1 px-3 rounded-l-xl bg-white/[0.06] border border-r-0 border-white/[0.1] text-xs font-medium text-zinc-300 shrink-0 tabular-nums">
                      <Phone size={13} className="text-zinc-400" />
                      +91
                    </span>
                    <input
                      id="pay-phone"
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value.replace(/\D/g, "").slice(0, 10));
                        clearError("phone");
                      }}
                      placeholder="9876543210"
                      className={`${inputClass(Boolean(errors.phone))} rounded-l-none tabular-nums`}
                    />
                  </div>
                  {errors.phone && (
                    <p className="mt-1.5 text-xs text-rose-400">{errors.phone}</p>
                  )}
                </div>
              </div>
            </section>

            {/* Step 2: Payment Method */}
            <section className="bg-[#12141C] border border-white/[0.08] rounded-2xl p-6 sm:p-7">
              <div className="flex items-center gap-3 mb-5 pb-4 border-b border-white/[0.07]">
                <span className="h-7 w-7 rounded-lg bg-rose-600/20 border border-rose-500/30 text-rose-400 text-xs font-semibold flex items-center justify-center tabular-nums">
                  2
                </span>
                <div>
                  <h2 className="text-base font-semibold text-white">Payment Method</h2>
                  <p className="text-xs text-zinc-400">
                    Choose how you would like to pay.
                  </p>
                </div>
              </div>

              {/* Method selector grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-6">
                {PAYMENT_METHODS.map((method) => {
                  const Icon = method.icon;
                  const active = paymentMethod === method.id;
                  return (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => {
                        setPaymentMethod(method.id);
                        setErrors((prev) => ({
                          ...prev,
                          upiId: "",
                          cardNumber: "",
                          cardName: "",
                          cardExpiry: "",
                          cardCvv: "",
                        }));
                      }}
                      className={`flex flex-col items-start gap-1.5 p-3 rounded-xl border text-left transition-all duration-150 cursor-pointer ${
                        active
                          ? "bg-rose-600/15 border-rose-500/70 text-white shadow-sm"
                          : "bg-white/[0.03] border-white/[0.08] text-zinc-300 hover:bg-white/[0.06] hover:border-white/20"
                      }`}
                    >
                      <Icon size={17} className={active ? "text-rose-400" : "text-zinc-400"} />
                      <span className="text-xs font-semibold">{method.label}</span>
                      <span className="text-[11px] text-zinc-500 leading-tight">{method.hint}</span>
                    </button>
                  );
                })}
              </div>

              {/* Method specific inputs */}
              {paymentMethod === "upi" && (
                <div className="space-y-3">
                  <div>
                    <label htmlFor="pay-upi" className="block text-xs font-medium text-zinc-300 mb-1.5">
                      UPI ID
                    </label>
                    <input
                      id="pay-upi"
                      type="text"
                      value={upiId}
                      onChange={(e) => {
                        setUpiId(e.target.value);
                        clearError("upiId");
                      }}
                      placeholder="username@okaxis"
                      className={inputClass(Boolean(errors.upiId))}
                    />
                    {errors.upiId && (
                      <p className="mt-1.5 text-xs text-rose-400">{errors.upiId}</p>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span className="text-[11px] text-zinc-500">Quick handles:</span>
                    {["@okaxis", "@ybl", "@paytm", "@ibl"].map((handle) => (
                      <button
                        key={handle}
                        type="button"
                        onClick={() => {
                          const base = (upiId.split("@")[0] || "alex").replace(/[^a-zA-Z0-9._-]/g, "");
                          setUpiId(`${base}${handle}`);
                          clearError("upiId");
                        }}
                        className="px-2.5 py-1 rounded-md bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-[11px] text-zinc-300 transition-colors cursor-pointer"
                      >
                        {handle}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {paymentMethod === "card" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label htmlFor="pay-card-num" className="block text-xs font-medium text-zinc-300 mb-1.5">
                      Card Number
                    </label>
                    <input
                      id="pay-card-num"
                      type="text"
                      inputMode="numeric"
                      value={cardNumber}
                      onChange={(e) => {
                        setCardNumber(formatCardNumber(e.target.value));
                        clearError("cardNumber");
                      }}
                      placeholder="1234 5678 9012 3456"
                      className={`${inputClass(Boolean(errors.cardNumber))} tabular-nums tracking-wider`}
                    />
                    {errors.cardNumber && (
                      <p className="mt-1.5 text-xs text-rose-400">{errors.cardNumber}</p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="pay-card-name" className="block text-xs font-medium text-zinc-300 mb-1.5">
                      Cardholder Name
                    </label>
                    <input
                      id="pay-card-name"
                      type="text"
                      value={cardName}
                      onChange={(e) => {
                        setCardName(e.target.value);
                        clearError("cardName");
                      }}
                      placeholder="Name on card"
                      className={inputClass(Boolean(errors.cardName))}
                    />
                    {errors.cardName && (
                      <p className="mt-1.5 text-xs text-rose-400">{errors.cardName}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="pay-card-expiry" className="block text-xs font-medium text-zinc-300 mb-1.5">
                      Expiry Date
                    </label>
                    <input
                      id="pay-card-expiry"
                      type="text"
                      inputMode="numeric"
                      maxLength={5}
                      value={cardExpiry}
                      onChange={(e) => {
                        setCardExpiry(formatExpiry(e.target.value));
                        clearError("cardExpiry");
                      }}
                      placeholder="MM/YY"
                      className={`${inputClass(Boolean(errors.cardExpiry))} tabular-nums`}
                    />
                    {errors.cardExpiry && (
                      <p className="mt-1.5 text-xs text-rose-400">{errors.cardExpiry}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="pay-card-cvv" className="block text-xs font-medium text-zinc-300 mb-1.5">
                      CVV
                    </label>
                    <input
                      id="pay-card-cvv"
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      value={cardCvv}
                      onChange={(e) => {
                        setCardCvv(e.target.value.replace(/\D/g, "").slice(0, 4));
                        clearError("cardCvv");
                      }}
                      placeholder="•••"
                      className={`${inputClass(Boolean(errors.cardCvv))} tabular-nums`}
                    />
                    {errors.cardCvv && (
                      <p className="mt-1.5 text-xs text-rose-400">{errors.cardCvv}</p>
                    )}
                  </div>
                </div>
              )}

              {paymentMethod === "netbanking" && (
                <div>
                  <label htmlFor="pay-bank" className="block text-xs font-medium text-zinc-300 mb-2">
                    Select Bank
                  </label>
                  <select
                    id="pay-bank"
                    value={selectedBank}
                    onChange={(e) => setSelectedBank(e.target.value)}
                    className={`${inputClass(Boolean(errors.selectedBank))} cursor-pointer`}
                  >
                    {BANKS.map((bank) => (
                      <option key={bank} value={bank} className="bg-[#141722] text-zinc-100">
                        {bank}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {paymentMethod === "wallet" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {WALLETS.map((wallet) => (
                    <button
                      key={wallet}
                      type="button"
                      onClick={() => setSelectedWallet(wallet)}
                      className={`px-4 py-3 rounded-xl border text-sm font-medium text-left transition-colors cursor-pointer ${
                        selectedWallet === wallet
                          ? "bg-rose-600/15 border-rose-500/70 text-white"
                          : "bg-white/[0.03] border-white/[0.08] text-zinc-300 hover:bg-white/[0.06]"
                      }`}
                    >
                      {wallet}
                    </button>
                  ))}
                </div>
              )}

              <div className="mt-5 pt-4 border-t border-white/[0.07] flex items-start gap-2 text-[11px] leading-relaxed text-zinc-500">
                <Info size={14} className="shrink-0 mt-0.5 text-zinc-500" />
                <span>
                  Demo payment flow: no real transaction is processed, and card numbers/CVV are never saved.
                </span>
              </div>
            </section>
          </div>

          {/* Right column: Sticky Booking Summary */}
          <aside className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="bg-[#12141C] border border-white/[0.09] rounded-2xl p-6 shadow-2xl">
              <h2 className="text-xs uppercase tracking-[0.2em] font-semibold text-rose-400 mb-4">
                Order Summary
              </h2>

              <div className="flex gap-4 pb-5 border-b border-dashed border-white/15">
                {movie?.poster_path ? (
                  <img
                    src={`https://image.tmdb.org/t/p/w154${movie.poster_path}`}
                    alt={movie.title}
                    referrerPolicy="no-referrer"
                    className="w-16 h-24 rounded-lg object-cover bg-[#1A1D28] shrink-0 ring-1 ring-white/10"
                  />
                ) : (
                  <div className="w-16 h-24 rounded-lg bg-[#1A1D28] border border-white/[0.08] flex items-center justify-center text-zinc-500 shrink-0">
                    <Film size={20} />
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <h3 className="text-lg font-semibold text-white leading-snug line-clamp-2">
                    {movie ? movie.title : "Selected Movie"}
                  </h3>
                  <p className="mt-1 flex items-center gap-1 text-xs text-zinc-400">
                    <MapPin size={12} className="text-rose-400 shrink-0" />
                    <span className="truncate">
                      {theatre.name}, {theatre.location}
                    </span>
                  </p>
                  <p className="mt-1 text-xs text-zinc-400 tabular-nums">
                    {showtime.format} • {showtime.language} • {selectedTime || showtime.time}
                  </p>
                </div>
              </div>

              {/* Seats */}
              <div className="py-4 border-b border-dashed border-white/15">
                <div className="flex items-center justify-between text-xs text-zinc-400 mb-2">
                  <span>Selected Seats ({pricing.seatCount})</span>
                  <span className="text-zinc-200 font-medium tabular-nums">
                    ₹{pricing.unitPrice} / ticket
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {selectedSeats.map((seat) => (
                    <span
                      key={seat}
                      className="px-2.5 py-1 rounded-md bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold tabular-nums"
                    >
                      {seat}
                    </span>
                  ))}
                </div>
              </div>

              {/* Price breakdown */}
              <div className="py-4 space-y-2.5 text-sm tabular-nums">
                <div className="flex justify-between text-zinc-300">
                  <span>
                    Tickets ({pricing.seatCount} × ₹{pricing.unitPrice})
                  </span>
                  <span className="text-white">₹{pricing.ticketSubtotal}</span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Convenience Fee</span>
                  <span>₹{pricing.convenienceFee}</span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>GST (18% on fee)</span>
                  <span>₹{pricing.gst}</span>
                </div>
                <div className="pt-3 mt-1 border-t border-white/[0.08] flex justify-between items-baseline">
                  <span className="text-sm font-semibold text-white">Total Payable</span>
                  <span className="text-2xl font-semibold text-emerald-400">
                    ₹{pricing.totalAmount}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={processing}
                className="mt-4 w-full flex items-center justify-center gap-2 bg-rose-600 hover:bg-rose-500 disabled:bg-rose-600/60 disabled:cursor-not-allowed text-white font-medium text-sm py-3.5 rounded-xl shadow-lg shadow-rose-950/50 transition-all duration-200 cursor-pointer tabular-nums"
              >
                {processing ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Processing payment...
                  </>
                ) : (
                  <>
                    <Lock size={15} />
                    Pay ₹{pricing.totalAmount}
                  </>
                )}
              </button>
            </div>
          </aside>
        </form>
      </div>
    </div>
  );
};

export default Payment;
