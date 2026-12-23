import React, { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Film,
  Info,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Ticket,
  User,
} from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const getPasswordStrength = (password) => {
  if (!password) return { score: 0, label: "", color: "bg-zinc-700" };
  let score = 0;
  if (password.length >= 6) score += 1;
  if (password.length >= 10) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password) || /[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) return { score: 1, label: "Weak", color: "bg-rose-500" };
  if (score === 2) return { score: 2, label: "Fair", color: "bg-amber-500" };
  if (score === 3) return { score: 3, label: "Good", color: "bg-sky-500" };
  return { score: 4, label: "Strong", color: "bg-emerald-500" };
};

const SignIn = ({ initialMode = "signin" }) => {
  const { signIn, signUp, isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const from = location.state?.from;
  const redirectMessage = location.state?.message;

  useEffect(() => {
    setMode(initialMode);
    setFormError("");
    setFieldErrors({});
  }, [initialMode]);

  useEffect(() => {
    if (!loading && isAuthenticated) {
      if (from?.pathname) {
        navigate(`${from.pathname}${from.search || ""}${from.hash || ""}`, {
          replace: true,
          state: from.state,
        });
      } else {
        navigate("/", { replace: true });
      }
    }
  }, [isAuthenticated, loading, navigate, from]);

  const strength = useMemo(() => getPasswordStrength(password), [password]);

  const switchMode = (nextMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    setFormError("");
    setFieldErrors({});
    setConfirmPassword("");
    navigate(nextMode === "signup" ? "/signup" : "/signin", {
      replace: true,
      state: location.state,
    });
  };

  const validate = () => {
    const errors = {};
    const trimmedEmail = email.trim();

    if (mode === "signup" && name.trim().length < 2) {
      errors.name = "Enter your full name (at least 2 characters).";
    }
    if (!emailRegex.test(trimmedEmail)) {
      errors.email = "Enter a valid email address.";
    }
    if (!password) {
      errors.password = "Enter your password.";
    } else if (mode === "signup" && password.length < 6) {
      errors.password = "Password must be at least 6 characters.";
    }
    if (mode === "signup" && confirmPassword !== password) {
      errors.confirmPassword = "Passwords do not match.";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!validate()) return;

    try {
      setSubmitting(true);
      if (mode === "signup") {
        const created = await signUp({ name, email, password, remember });
        toast.success(`Welcome, ${created.name.split(" ")[0]}!`);
      } else {
        const signedIn = await signIn({ email, password, remember });
        toast.success(`Welcome back, ${signedIn.name.split(" ")[0]}!`);
      }
    } catch (err) {
      const message = err?.message || "Something went wrong. Please try again.";
      setFormError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = (hasError) =>
    `w-full pl-11 pr-4 py-3 rounded-xl bg-white/[0.04] border text-sm text-zinc-100 placeholder-zinc-500 outline-none transition-colors duration-200 ${
      hasError
        ? "border-rose-500/80 focus:border-rose-500 bg-rose-500/[0.04]"
        : "border-white/[0.1] focus:border-rose-500/70 focus:bg-white/[0.06]"
    }`;

  return (
    <div className="relative flex-1 flex items-center justify-center px-4 sm:px-6 py-10 md:py-16 overflow-hidden">
      {/* Ambient cinematic background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/4 w-[28rem] h-[28rem] rounded-full bg-rose-600/15 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 right-1/4 w-[24rem] h-[24rem] rounded-full bg-amber-500/10 blur-[120px]"
      />

      <div className="relative w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden border border-white/[0.09] bg-[#10121A]/95 shadow-2xl shadow-black/60 backdrop-blur-xl">
        {/* Left branding panel */}
        <div className="hidden lg:flex lg:col-span-5 flex-col justify-between p-10 bg-gradient-to-br from-rose-950/55 via-[#131622] to-[#0B0D14] border-r border-white/[0.07]">
          <div>
            <Link to="/" className="inline-flex items-center gap-2">
              <img
                src="https://cdn.prod.website-files.com/600ee75084e3fe0e5731624c/65b6384089ec9e265952391f_bookmyshow-logo-vector-removebg-preview%20(1).png"
                alt="BookMyShow"
                referrerPolicy="no-referrer"
                className="w-36 brightness-0 invert opacity-95"
              />
            </Link>

            <p className="mt-10 text-xs uppercase tracking-[0.22em] font-semibold text-rose-400">
              Your Cinema Pass
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight leading-tight text-white">
              Skip the line. Book your favorite seats in seconds.
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-zinc-400">
              Sign in to manage your movie tickets, revisit past bookings, and pick up right where you left off at checkout.
            </p>
          </div>

          <ul className="space-y-4 mt-10">
            <li className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-rose-500/15 border border-rose-500/25 text-rose-400 shrink-0">
                <Ticket size={16} />
              </div>
              <div>
                <p className="text-sm font-medium text-zinc-100">Saved booking history</p>
                <p className="text-xs text-zinc-400 mt-0.5">Access confirmed tickets anytime from your profile menu.</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-rose-500/15 border border-rose-500/25 text-rose-400 shrink-0">
                <Film size={16} />
              </div>
              <div>
                <p className="text-sm font-medium text-zinc-100">Seamless seat checkout</p>
                <p className="text-xs text-zinc-400 mt-0.5">Selected showtimes and seats are kept safe while you sign in.</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-rose-500/15 border border-rose-500/25 text-rose-400 shrink-0">
                <ShieldCheck size={16} />
              </div>
              <div>
                <p className="text-sm font-medium text-zinc-100">Protected local sessions</p>
                <p className="text-xs text-zinc-400 mt-0.5">Passwords are salted and hashed in your browser.</p>
              </div>
            </li>
          </ul>
        </div>

        {/* Right form panel */}
        <div className="lg:col-span-7 p-6 sm:p-10 md:p-12 flex flex-col justify-center">
          {/* Header */}
          <div className="mb-7">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
              {mode === "signin" ? "Welcome back" : "Create your account"}
            </h2>
            <p className="mt-1.5 text-sm text-zinc-400">
              {mode === "signin"
                ? "Sign in with your email and password to continue."
                : "Join to save your tickets and check out faster."}
            </p>
          </div>

          {/* Mode tabs */}
          <div className="grid grid-cols-2 p-1 rounded-xl bg-white/[0.04] border border-white/[0.07] mb-6">
            <button
              type="button"
              onClick={() => switchMode("signin")}
              className={`py-2.5 text-sm font-medium rounded-lg transition-all duration-200 cursor-pointer ${
                mode === "signin"
                  ? "bg-rose-600 text-white shadow-md shadow-rose-950/60"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => switchMode("signup")}
              className={`py-2.5 text-sm font-medium rounded-lg transition-all duration-200 cursor-pointer ${
                mode === "signup"
                  ? "bg-rose-600 text-white shadow-md shadow-rose-950/60"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              Create Account
            </button>
          </div>

          {/* Redirect message banner */}
          {redirectMessage && (
            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs sm:text-sm text-amber-200">
              <Info size={16} className="shrink-0 mt-0.5 text-amber-400" />
              <span>{redirectMessage}</span>
            </div>
          )}

          {/* Error banner */}
          {formError && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-xs sm:text-sm text-rose-200"
            >
              <AlertCircle size={16} className="shrink-0 mt-0.5 text-rose-400" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {mode === "signup" && (
              <div>
                <label htmlFor="auth-name" className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <User size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
                  <input
                    id="auth-name"
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (fieldErrors.name) setFieldErrors((p) => ({ ...p, name: "" }));
                    }}
                    placeholder="Alex Sharma"
                    className={inputClass(Boolean(fieldErrors.name))}
                  />
                </div>
                {fieldErrors.name && (
                  <p className="mt-1.5 text-xs text-rose-400">{fieldErrors.name}</p>
                )}
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-xs font-medium text-zinc-300 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: "" }));
                  }}
                  placeholder="you@example.com"
                  className={inputClass(Boolean(fieldErrors.email))}
                />
              </div>
              {fieldErrors.email && (
                <p className="mt-1.5 text-xs text-rose-400">{fieldErrors.email}</p>
              )}
            </div>

            <div>
              <label htmlFor="auth-password" className="block text-xs font-medium text-zinc-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
                <input
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={mode === "signin" ? "current-password" : "new-password"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: "" }));
                  }}
                  placeholder={mode === "signin" ? "Enter your password" : "At least 6 characters"}
                  className={`${inputClass(Boolean(fieldErrors.password))} pr-11`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-200 transition-colors cursor-pointer p-1"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {fieldErrors.password && (
                <p className="mt-1.5 text-xs text-rose-400">{fieldErrors.password}</p>
              )}

              {mode === "signup" && password && (
                <div className="mt-2.5">
                  <div className="flex gap-1.5">
                    {[1, 2, 3, 4].map((level) => (
                      <div
                        key={level}
                        className={`h-1 flex-1 rounded-full transition-colors duration-200 ${
                          strength.score >= level ? strength.color : "bg-white/[0.08]"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="mt-1 text-[11px] text-zinc-400">
                    Password strength: <span className="text-zinc-200 font-medium">{strength.label}</span>
                  </p>
                </div>
              )}
            </div>

            {mode === "signup" && (
              <div>
                <label htmlFor="auth-confirm-password" className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
                  <input
                    id="auth-confirm-password"
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (fieldErrors.confirmPassword) {
                        setFieldErrors((p) => ({ ...p, confirmPassword: "" }));
                      }
                    }}
                    placeholder="Re-enter your password"
                    className={`${inputClass(Boolean(fieldErrors.confirmPassword))} pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-200 transition-colors cursor-pointer p-1"
                  >
                    {showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
                {fieldErrors.confirmPassword ? (
                  <p className="mt-1.5 text-xs text-rose-400">{fieldErrors.confirmPassword}</p>
                ) : (
                  confirmPassword && confirmPassword === password && (
                    <p className="mt-1.5 text-xs text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 size={13} /> Passwords match
                    </p>
                  )
                )}
              </div>
            )}

            <div className="flex items-center justify-between pt-1">
              <label className="inline-flex items-center gap-2 text-xs sm:text-sm text-zinc-300 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="h-4 w-4 rounded border-white/20 bg-white/[0.06] accent-rose-600 cursor-pointer"
                />
                Keep me signed in
              </label>
              <Link
                to="/"
                className="text-xs sm:text-sm text-zinc-400 hover:text-zinc-200 transition-colors"
              >
                Back to movies
              </Link>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-2 flex items-center justify-center gap-2 bg-rose-600 hover:bg-rose-500 disabled:bg-rose-600/60 disabled:cursor-not-allowed text-white font-medium text-sm py-3.5 rounded-xl transition-all duration-200 shadow-lg shadow-rose-950/50 cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  {mode === "signin" ? "Signing in..." : "Creating account..."}
                </>
              ) : (
                <>
                  {mode === "signin" ? "Sign In" : "Create Account"}
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-xs sm:text-sm text-zinc-400">
            {mode === "signin" ? "New to BookMyShow? " : "Already have an account? "}
            <button
              type="button"
              onClick={() => switchMode(mode === "signin" ? "signup" : "signin")}
              className="font-medium text-rose-400 hover:text-rose-300 transition-colors cursor-pointer"
            >
              {mode === "signin" ? "Create an account" : "Sign in"}
            </button>
          </p>

          <div className="mt-6 pt-5 border-t border-white/[0.07] flex items-start gap-2 text-[11px] leading-relaxed text-zinc-500">
            <Info size={14} className="shrink-0 mt-0.5 text-zinc-500" />
            <span>
              Demo authentication: accounts and sessions are stored locally in this browser because no backend server is configured.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignIn;
