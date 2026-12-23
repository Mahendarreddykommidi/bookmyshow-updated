import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

const AuthContext = createContext(null);

const USERS_STORAGE_KEY = "bms_auth_users";
const SESSION_STORAGE_KEY = "bms_auth_session";
const BOOKINGS_STORAGE_KEY = "bms_user_bookings";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const readJson = (storage, key, fallback) => {
  try {
    const raw = storage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const writeJson = (storage, key, value) => {
  storage.setItem(key, JSON.stringify(value));
};

const toHex = (buffer) =>
  Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");

const generateSalt = () => {
  if (globalThis.crypto?.getRandomValues) {
    const bytes = new Uint8Array(16);
    globalThis.crypto.getRandomValues(bytes);
    return toHex(bytes);
  }
  return `${Date.now().toString(16)}${Math.random().toString(16).slice(2)}`;
};

const generateId = () => {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }
  return `usr_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
};

// Uses PBKDF2-SHA256 when Web Crypto is available (HTTPS / localhost),
// with a deterministic salted fallback for non-secure LAN HTTP previews.
const hashPassword = async (password, salt) => {
  if (globalThis.crypto?.subtle) {
    const encoder = new TextEncoder();
    const keyMaterial = await globalThis.crypto.subtle.importKey(
      "raw",
      encoder.encode(password),
      "PBKDF2",
      false,
      ["deriveBits"]
    );
    const derived = await globalThis.crypto.subtle.deriveBits(
      {
        name: "PBKDF2",
        salt: encoder.encode(salt),
        iterations: 100000,
        hash: "SHA-256",
      },
      keyMaterial,
      256
    );
    return `pbkdf2:${toHex(derived)}`;
  }

  // Lightweight fallback only when crypto.subtle is unavailable.
  const input = `${salt}:${password}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < input.length; i += 1) {
    const code = input.charCodeAt(i);
    h1 ^= code;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= code + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return `fb:${(h1 >>> 0).toString(16).padStart(8, "0")}${(h2 >>> 0).toString(16).padStart(8, "0")}`;
};

const sanitizeUser = ({ id, name, email, createdAt }) => ({
  id,
  name,
  email,
  createdAt,
});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const session =
      readJson(localStorage, SESSION_STORAGE_KEY, null) ||
      readJson(sessionStorage, SESSION_STORAGE_KEY, null);

    if (session?.userId) {
      const users = readJson(localStorage, USERS_STORAGE_KEY, []);
      const existing = users.find((u) => u.id === session.userId);
      if (existing) {
        setUser(sanitizeUser(existing));
      } else {
        localStorage.removeItem(SESSION_STORAGE_KEY);
        sessionStorage.removeItem(SESSION_STORAGE_KEY);
      }
    }
    setLoading(false);
  }, []);

  const persistSession = (userId, remember) => {
    const payload = { userId, signedInAt: new Date().toISOString() };
    localStorage.removeItem(SESSION_STORAGE_KEY);
    sessionStorage.removeItem(SESSION_STORAGE_KEY);
    writeJson(remember ? localStorage : sessionStorage, SESSION_STORAGE_KEY, payload);
  };

  const signUp = useCallback(async ({ name, email, password, remember = true }) => {
    const trimmedName = (name || "").trim();
    const normalizedEmail = (email || "").trim().toLowerCase();

    if (trimmedName.length < 2) {
      throw new Error("Please enter your full name (at least 2 characters).");
    }
    if (!emailRegex.test(normalizedEmail)) {
      throw new Error("Please enter a valid email address.");
    }
    if (!password || password.length < 6) {
      throw new Error("Password must be at least 6 characters long.");
    }

    const users = readJson(localStorage, USERS_STORAGE_KEY, []);
    if (users.some((u) => u.email === normalizedEmail)) {
      throw new Error("An account with this email already exists. Please sign in.");
    }

    const salt = generateSalt();
    const passwordHash = await hashPassword(password, salt);

    const newUser = {
      id: generateId(),
      name: trimmedName,
      email: normalizedEmail,
      salt,
      passwordHash,
      createdAt: new Date().toISOString(),
    };

    writeJson(localStorage, USERS_STORAGE_KEY, [...users, newUser]);
    persistSession(newUser.id, remember);

    const safeUser = sanitizeUser(newUser);
    setUser(safeUser);
    return safeUser;
  }, []);

  const signIn = useCallback(async ({ email, password, remember = true }) => {
    const normalizedEmail = (email || "").trim().toLowerCase();

    if (!emailRegex.test(normalizedEmail)) {
      throw new Error("Please enter a valid email address.");
    }
    if (!password) {
      throw new Error("Please enter your password.");
    }

    const users = readJson(localStorage, USERS_STORAGE_KEY, []);
    const existing = users.find((u) => u.email === normalizedEmail);

    if (!existing) {
      throw new Error("Invalid email or password.");
    }

    const candidateHash = await hashPassword(password, existing.salt);
    if (candidateHash !== existing.passwordHash) {
      throw new Error("Invalid email or password.");
    }

    persistSession(existing.id, remember);

    const safeUser = sanitizeUser(existing);
    setUser(safeUser);
    return safeUser;
  }, []);

  const signOut = useCallback(() => {
    localStorage.removeItem(SESSION_STORAGE_KEY);
    sessionStorage.removeItem(SESSION_STORAGE_KEY);
    setUser(null);
  }, []);

  const getBookings = useCallback(() => {
    if (!user) return [];
    const allBookings = readJson(localStorage, BOOKINGS_STORAGE_KEY, {});
    return Array.isArray(allBookings[user.id]) ? allBookings[user.id] : [];
  }, [user]);

  const saveBooking = useCallback(
    (booking) => {
      if (!user || !booking) return;
      const allBookings = readJson(localStorage, BOOKINGS_STORAGE_KEY, {});
      const userBookings = Array.isArray(allBookings[user.id]) ? allBookings[user.id] : [];
      const bookingKey =
        booking.bookingId ||
        `${booking.movie?.id || ""}|${booking.theatre?.id || booking.theatre?.name || ""}|${booking.showtime?.id || booking.showtime?.time || ""}|${(booking.selectedSeats || []).slice().sort().join(",")}|${booking.selectedTime || ""}`;

      if (userBookings.some((b) => b.key === bookingKey)) {
        return;
      }

      const entry = {
        id: generateId(),
        key: bookingKey,
        bookingId: booking.bookingId || null,
        bookedAt: booking.bookedAt || new Date().toISOString(),
        movie: booking.movie
          ? { id: booking.movie.id, title: booking.movie.title, poster_path: booking.movie.poster_path }
          : null,
        theatre: booking.theatre || null,
        showtime: booking.showtime || null,
        selectedSeats: booking.selectedSeats || [],
        selectedTime: booking.selectedTime || null,
        userDetails: booking.userDetails
          ? {
              fullName: booking.userDetails.fullName || "",
              email: booking.userDetails.email || "",
              phone: booking.userDetails.phone || "",
            }
          : null,
        paymentMethod: booking.paymentMethod || null,
        paymentStatus: booking.paymentStatus || null,
        totalAmount: typeof booking.totalAmount === "number" ? booking.totalAmount : null,
      };

      allBookings[user.id] = [entry, ...userBookings];
      writeJson(localStorage, BOOKINGS_STORAGE_KEY, allBookings);
    },
    [user]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        loading,
        signIn,
        signUp,
        signOut,
        getBookings,
        saveBooking,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }
  return ctx;
};

export { AuthContext };
