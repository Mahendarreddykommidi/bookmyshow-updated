import { Search, Menu, ChevronDown, LogOut, Ticket, X, Film, Loader2, Star } from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useAppContext } from '../context/Appcontext';
import { hasTmdbCredentials, tmdbApi } from '../utils/api';

const getInitials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'U';

const getYear = (dateString) => {
  if (!dateString) return '';
  const year = new Date(dateString).getFullYear();
  return Number.isNaN(year) ? '' : String(year);
};

const Navbar = () => {
  const cities = ['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Hyderabad', 'Kolkata', 'Pune', 'Ahmedabad'];
  const [selectedCity, setSelectedCity] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [remoteResults, setRemoteResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);

  const { user, isAuthenticated, signOut } = useAuth();
  const { popular = [], nowPlaying = [], upcoming = [] } = useAppContext();
  const navigate = useNavigate();
  const cityRef = useRef(null);
  const userMenuRef = useRef(null);
  const desktopSearchRef = useRef(null);
  const mobileSearchRef = useRef(null);
  const mobileMenuRef = useRef(null);

  // Deduplicate all movies already loaded in AppContext for instant local search
  const localMovies = useMemo(() => {
    const map = new Map();
    [...nowPlaying, ...popular, ...upcoming].forEach((movie) => {
      if (movie?.id && !map.has(movie.id)) {
        map.set(movie.id, movie);
      }
    });
    return Array.from(map.values());
  }, [nowPlaying, popular, upcoming]);

  const trimmedQuery = searchValue.trim();

  // Instant client-side matches from loaded movies
  const localMatches = useMemo(() => {
    if (!trimmedQuery) return popular.slice(0, 5);
    const q = trimmedQuery.toLowerCase();
    return localMovies.filter((movie) =>
      movie?.title?.toLowerCase().includes(q)
    );
  }, [trimmedQuery, localMovies, popular]);

  // Debounced remote TMDB search for queries with 2+ characters
  useEffect(() => {
    if (trimmedQuery.length < 2 || !hasTmdbCredentials) {
      setRemoteResults([]);
      setIsSearching(false);
      setSearchError("");
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        setIsSearching(true);
        setSearchError("");
        const res = await tmdbApi.get("/search/movie", {
          params: {
            query: trimmedQuery,
            language: "en-US",
            include_adult: false,
            page: 1,
          },
          signal: controller.signal,
        });
        setRemoteResults(Array.isArray(res.data?.results) ? res.data.results : []);
      } catch (err) {
        if (err?.name !== "CanceledError" && err?.code !== "ERR_CANCELED") {
          setRemoteResults([]);
          setSearchError("Unable to load online results right now.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsSearching(false);
        }
      }
    }, 250);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [trimmedQuery]);

  // Merge remote TMDB matches (relevance order) with local matches, deduped by id
  const searchResults = useMemo(() => {
    if (!trimmedQuery) return popular.slice(0, 5);
    const map = new Map();
    remoteResults.forEach((movie) => {
      if (movie?.id && !map.has(movie.id)) map.set(movie.id, movie);
    });
    localMatches.forEach((movie) => {
      if (movie?.id && !map.has(movie.id)) map.set(movie.id, movie);
    });
    return Array.from(map.values()).slice(0, 8);
  }, [trimmedQuery, remoteResults, localMatches, popular]);

  useEffect(() => {
    setActiveIndex(-1);
  }, [trimmedQuery, searchResults.length]);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (cityRef.current && !cityRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setShowUserMenu(false);
      }
      const clickedDesktopSearch = desktopSearchRef.current?.contains(event.target);
      const clickedMobileSearch = mobileSearchRef.current?.contains(event.target);
      const clickedMobileMenu = mobileMenuRef.current?.contains(event.target);
      if (!clickedDesktopSearch && !clickedMobileSearch && !clickedMobileMenu) {
        setShowSearchResults(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setShowDropdown(false);
        setShowUserMenu(false);
        setShowSearchResults(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleSignOut = () => {
    signOut();
    setShowUserMenu(false);
    setMobileMenuOpen(false);
    toast.success("Signed out successfully.");
    navigate('/');
  };

  const handleSelectMovie = (movie) => {
    if (!movie?.id) return;
    setSearchValue("");
    setShowSearchResults(false);
    setMobileSearchOpen(false);
    setMobileMenuOpen(false);
    setActiveIndex(-1);
    navigate(`/movies/${movie.id}`, { state: { movie } });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchResults.length > 0 && trimmedQuery) {
      const chosen = activeIndex >= 0 ? searchResults[activeIndex] : searchResults[0];
      handleSelectMovie(chosen);
      return;
    }
    setShowSearchResults(true);
  };

  const handleSearchKeyDown = (e) => {
    if (!showSearchResults && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setShowSearchResults(true);
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (searchResults.length === 0) return;
      setActiveIndex((prev) => (prev + 1) % searchResults.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (searchResults.length === 0) return;
      setActiveIndex((prev) => (prev <= 0 ? searchResults.length - 1 : prev - 1));
    } else if (e.key === 'Escape') {
      setShowSearchResults(false);
      setActiveIndex(-1);
    }
  };

  const handleClearSearch = () => {
    setSearchValue("");
    setRemoteResults([]);
    setSearchError("");
    setActiveIndex(-1);
  };

  const renderSearchDropdown = (className = "") => {
    if (!showSearchResults) return null;
    if (!trimmedQuery && searchResults.length === 0) return null;

    return (
      <div
        role="listbox"
        aria-label="Movie search results"
        className={`bg-[#141722] border border-white/[0.12] rounded-xl shadow-2xl shadow-black/70 overflow-hidden z-50 ${className}`}
      >
        <div className="flex items-center justify-between px-3.5 py-2 border-b border-white/[0.07]">
          <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-400">
            {trimmedQuery ? "Search Results" : "Trending Now"}
          </span>
          {isSearching && (
            <span className="inline-flex items-center gap-1.5 text-[11px] text-rose-400">
              <Loader2 size={12} className="animate-spin" />
              Searching...
            </span>
          )}
        </div>

        <div className="max-h-80 overflow-y-auto divide-y divide-white/[0.05]">
          {searchResults.length > 0 ? (
            searchResults.map((movie, index) => {
              const year = getYear(movie.release_date);
              const rating =
                typeof movie.vote_average === "number" && movie.vote_average > 0
                  ? movie.vote_average.toFixed(1)
                  : null;
              const isActive = index === activeIndex;

              return (
                <button
                  key={movie.id}
                  type="button"
                  role="option"
                  aria-selected={isActive}
                  onMouseEnter={() => setActiveIndex(index)}
                  onMouseDown={(e) => {
                    // Prevent input blur before click registers
                    e.preventDefault();
                    handleSelectMovie(movie);
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                    isActive
                      ? "bg-rose-600/20 text-white"
                      : "hover:bg-white/[0.06] text-zinc-100"
                  }`}
                >
                  {movie.poster_path ? (
                    <img
                      src={`https://image.tmdb.org/t/p/w92${movie.poster_path}`}
                      alt={movie.title}
                      referrerPolicy="no-referrer"
                      className="w-10 h-14 rounded-md object-cover bg-[#1A1D28] shrink-0"
                    />
                  ) : (
                    <div className="w-10 h-14 rounded-md bg-[#1A1D28] border border-white/[0.08] flex items-center justify-center text-zinc-500 shrink-0">
                      <Film size={16} />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate text-zinc-100">
                      {movie.title}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5 text-xs text-zinc-400 tabular-nums">
                      {year && <span>{year}</span>}
                      {year && rating && <span>•</span>}
                      {rating && (
                        <span className="inline-flex items-center gap-1 text-amber-400 font-medium">
                          <Star size={11} className="fill-amber-400" />
                          {rating}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })
          ) : isSearching ? (
            <div className="px-4 py-6 text-center text-sm text-zinc-400">
              Searching for &ldquo;{trimmedQuery}&rdquo;...
            </div>
          ) : (
            <div className="px-4 py-6 text-center">
              <p className="text-sm text-zinc-300">
                No movies found for &ldquo;{trimmedQuery}&rdquo;
              </p>
              <p className="text-xs text-zinc-500 mt-1">
                {searchError || "Try another movie title."}
              </p>
            </div>
          )}
        </div>
      </div>
    );
  };

  const firstName = user?.name?.trim().split(/\s+/)[0] || '';

  return (
    <div className='sticky top-0 z-40 flex items-center justify-between gap-4 md:gap-8 py-3.5 px-6 md:px-16 lg:px-24 border-b border-white/[0.08] bg-[#0B0D14]/90 backdrop-blur-xl'>
      {/* Logo */}
      <Link to="/" className="shrink-0">
        <img
          src="https://cdn.prod.website-files.com/600ee75084e3fe0e5731624c/65b6384089ec9e265952391f_bookmyshow-logo-vector-removebg-preview%20(1).png"
          alt="BookMyShow"
          referrerPolicy="no-referrer"
          className="w-28 md:w-36 brightness-0 invert opacity-95 hover:opacity-100 transition-opacity duration-200"
        />
      </Link>

      {/* Desktop Search */}
      <div className="relative max-w-lg w-full max-sm:hidden" ref={desktopSearchRef}>
        <form
          onSubmit={handleSearchSubmit}
          className="w-full px-3 py-1.5 items-center rounded-xl border border-white/[0.1] bg-white/[0.05] focus-within:border-rose-500/60 focus-within:bg-white/[0.08] transition-colors duration-200 flex"
        >
          <input
            type="text"
            value={searchValue}
            onFocus={() => setShowSearchResults(true)}
            onChange={(e) => {
              setSearchValue(e.target.value);
              setShowSearchResults(true);
            }}
            onKeyDown={handleSearchKeyDown}
            placeholder="Search for movies, theatres..."
            aria-label="Search for movies"
            autoComplete="off"
            className="w-full border-0 outline-none rounded-lg px-3 py-1.5 bg-transparent text-sm text-zinc-100 placeholder-zinc-400"
          />
          {searchValue && (
            <button
              type="button"
              onClick={handleClearSearch}
              aria-label="Clear search"
              className="p-1.5 text-zinc-400 hover:text-white transition-colors cursor-pointer shrink-0"
            >
              <X size={16} />
            </button>
          )}
          <button
            type="submit"
            aria-label="Search"
            className="ml-1.5 p-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white transition-colors duration-200 flex items-center justify-center shrink-0 cursor-pointer"
          >
            <Search size={18} />
          </button>
        </form>

        {renderSearchDropdown("absolute left-0 right-0 mt-2")}
      </div>

      {/* Mobile menu and search toggles */}
      <div className="flex items-center gap-2 md:hidden">
        <button
          className="p-2.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-zinc-200 border border-white/[0.08] transition-colors"
          onClick={() => {
            setMobileSearchOpen((prev) => {
              const next = !prev;
              if (next) {
                setMobileMenuOpen(false);
                setShowSearchResults(true);
              }
              return next;
            });
          }}
          aria-label="Toggle search"
        >
          <Search size={20} />
        </button>
        <button
          className="p-2.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-zinc-200 border border-white/[0.08] transition-colors"
          onClick={() => {
            setMobileMenuOpen((prev) => !prev);
            setMobileSearchOpen(false);
          }}
          aria-label="Toggle menu"
        >
          <Menu size={22} />
        </button>
      </div>

      {/* Desktop City Dropdown & Auth */}
      <div className="items-center max-sm:hidden flex gap-3 shrink-0">
        <div className="relative" ref={cityRef}>
          <button
            className="bg-white/[0.06] hover:bg-white/[0.11] border border-white/[0.1] text-zinc-200 text-sm font-medium px-4 py-2 rounded-lg transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer"
            onClick={() => setShowDropdown((prev) => !prev)}
          >
            {selectedCity ? selectedCity : "Select City"}
          </button>
          {showDropdown && (
            <div className="absolute right-0 mt-2 w-44 bg-[#141722] border border-white/[0.12] rounded-xl shadow-2xl py-1.5 z-50">
              {cities.map((city, index) => (
                <button
                  key={index}
                  className={`block w-full text-left px-4 py-2 text-sm transition-colors cursor-pointer ${selectedCity === city ? "bg-rose-600/20 text-rose-300 font-medium" : "text-zinc-300 hover:bg-white/[0.06] hover:text-white"}`}
                  onClick={() => {
                    setSelectedCity(city);
                    setShowDropdown(false);
                  }}
                >
                  {city}
                </button>
              ))}
            </div>
          )}
        </div>

        {isAuthenticated ? (
          <div className="relative" ref={userMenuRef}>
            <button
              onClick={() => setShowUserMenu((prev) => !prev)}
              className="flex items-center gap-2.5 pl-1.5 pr-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.11] border border-white/[0.1] transition-colors duration-200 cursor-pointer"
            >
              <span className="h-7 w-7 rounded-md bg-rose-600 text-white text-xs font-semibold flex items-center justify-center shrink-0">
                {getInitials(user?.name)}
              </span>
              <span className="text-sm font-medium text-zinc-100 whitespace-nowrap max-w-[110px] truncate">
                {firstName}
              </span>
              <ChevronDown
                size={15}
                className={`text-zinc-400 transition-transform duration-150 ${showUserMenu ? 'rotate-180' : ''}`}
              />
            </button>

            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-56 bg-[#141722] border border-white/[0.12] rounded-xl shadow-2xl py-1.5 z-50">
                <div className="px-4 py-2.5 border-b border-white/[0.08]">
                  <p className="text-sm font-medium text-white truncate">{user?.name}</p>
                  <p className="text-xs text-zinc-400 truncate mt-0.5">{user?.email}</p>
                </div>
                <Link
                  to="/mybookings"
                  onClick={() => setShowUserMenu(false)}
                  className="flex items-center gap-2.5 w-full px-4 py-2.5 text-sm text-zinc-200 hover:bg-white/[0.06] hover:text-white transition-colors"
                >
                  <Ticket size={15} className="text-rose-400" />
                  My Bookings
                </Link>
                <button
                  onClick={handleSignOut}
                  className="flex items-center gap-2.5 w-full text-left px-4 py-2.5 text-sm text-rose-300 hover:bg-rose-500/10 hover:text-rose-200 transition-colors cursor-pointer"
                >
                  <LogOut size={15} />
                  Sign Out
                </button>
              </div>
            )}
          </div>
        ) : (
          <Link
            to="/signin"
            className='bg-rose-600 hover:bg-rose-500 px-5 py-2 text-sm font-medium text-white rounded-lg transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer capitalize'
          >
            sign in
          </Link>
        )}
      </div>

      {/* Mobile Searchbar */}
      {mobileSearchOpen && (
        <div
          ref={mobileSearchRef}
          className="absolute top-0 left-0 w-full bg-[#0B0D14] border-b border-white/[0.1] shadow-2xl px-4 py-3 z-50 md:hidden"
        >
          <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
            <div className="relative flex-1 flex items-center border border-white/[0.1] rounded-lg bg-white/[0.06] focus-within:border-rose-500/60 transition">
              <input
                type="text"
                autoFocus
                value={searchValue}
                onFocus={() => setShowSearchResults(true)}
                onChange={(e) => {
                  setSearchValue(e.target.value);
                  setShowSearchResults(true);
                }}
                onKeyDown={handleSearchKeyDown}
                placeholder="Search for movies, theatres..."
                aria-label="Search for movies"
                autoComplete="off"
                className="w-full border-0 outline-none rounded-lg px-4 py-2 bg-transparent text-sm text-zinc-100 placeholder-zinc-400"
              />
              {searchValue && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  aria-label="Clear search"
                  className="pr-2.5 text-zinc-400 hover:text-white transition-colors"
                >
                  <X size={16} />
                </button>
              )}
            </div>
            <button
              type="submit"
              aria-label="Search"
              className="p-2.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white transition flex items-center justify-center shrink-0"
            >
              <Search size={18} />
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileSearchOpen(false);
                setShowSearchResults(false);
              }}
              aria-label="Close search"
              className="p-2.5 rounded-lg bg-white/[0.06] text-zinc-300 border border-white/[0.08] shrink-0"
            >
              <X size={18} />
            </button>
          </form>

          {renderSearchDropdown("mt-2.5 w-full")}
        </div>
      )}

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div
          ref={mobileMenuRef}
          className="absolute top-full right-0 w-full bg-[#0E1017] border-b border-white/[0.1] shadow-2xl z-50 flex flex-col gap-3 p-4 md:hidden"
        >
          {/* Mobile Searchbar inside menu */}
          <div className="relative mb-1">
            <form onSubmit={handleSearchSubmit} className="flex items-center">
              <div className="relative flex-1 flex items-center border border-white/[0.1] rounded-lg bg-white/[0.06] focus-within:border-rose-500/60 transition">
                <input
                  type="text"
                  value={searchValue}
                  onFocus={() => setShowSearchResults(true)}
                  onChange={(e) => {
                    setSearchValue(e.target.value);
                    setShowSearchResults(true);
                  }}
                  onKeyDown={handleSearchKeyDown}
                  placeholder="Search for movies, theatres..."
                  aria-label="Search for movies"
                  autoComplete="off"
                  className="w-full border-0 outline-none rounded-lg px-4 py-2.5 bg-transparent text-sm text-zinc-100 placeholder-zinc-400"
                />
                {searchValue && (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    aria-label="Clear search"
                    className="pr-2.5 text-zinc-400 hover:text-white transition-colors"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
              <button
                type="submit"
                aria-label="Search"
                className="ml-2 p-2.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white transition flex items-center justify-center shrink-0"
              >
                <Search size={18} />
              </button>
            </form>
            {!mobileSearchOpen && renderSearchDropdown("mt-2 w-full")}
          </div>

          <div className="relative mb-1">
            <button
              className="bg-white/[0.06] border border-white/[0.1] text-zinc-200 text-sm font-medium px-4 py-2.5 rounded-lg w-full text-left"
              onClick={() => setShowDropdown((prev) => !prev)}
            >
              {selectedCity ? selectedCity : "Select City"}
            </button>
            {showDropdown && (
              <div className="absolute left-0 mt-2 w-full bg-[#141722] border border-white/[0.12] rounded-xl shadow-2xl py-1.5 z-50">
                {cities.map((city, index) => (
                  <button
                    key={index}
                    className={`block w-full text-left px-4 py-2 text-sm transition-colors ${selectedCity === city ? "bg-rose-600/20 text-rose-300 font-medium" : "text-zinc-300 hover:bg-white/[0.06]"}`}
                    onClick={() => {
                      setSelectedCity(city);
                      setShowDropdown(false);
                      setMobileMenuOpen(false);
                    }}
                  >
                    {city}
                  </button>
                ))}
              </div>
            )}
          </div>

          {isAuthenticated ? (
            <div className="pt-2 border-t border-white/[0.08] space-y-2">
              <div className="flex items-center gap-3 px-2 py-1.5">
                <span className="h-9 w-9 rounded-lg bg-rose-600 text-white text-xs font-semibold flex items-center justify-center shrink-0">
                  {getInitials(user?.name)}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-white truncate">{user?.name}</p>
                  <p className="text-xs text-zinc-400 truncate">{user?.email}</p>
                </div>
              </div>
              <Link
                to="/mybookings"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center gap-2 bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.1] px-6 py-2.5 text-sm font-medium text-zinc-100 rounded-lg w-full transition-colors"
              >
                <Ticket size={16} className="text-rose-400" />
                My Bookings
              </Link>
              <button
                onClick={handleSignOut}
                className="flex items-center justify-center gap-2 bg-rose-600/15 hover:bg-rose-600/25 border border-rose-500/30 px-6 py-2.5 text-sm font-medium text-rose-300 rounded-lg w-full transition-colors cursor-pointer"
              >
                <LogOut size={16} />
                Sign Out
              </button>
            </div>
          ) : (
            <Link
              to="/signin"
              onClick={() => setMobileMenuOpen(false)}
              className='block text-center bg-rose-600 hover:bg-rose-500 px-6 py-2.5 text-sm font-medium text-white rounded-lg w-full capitalize transition-colors'
            >
              sign in
            </Link>
          )}
        </div>
      )}
    </div>
  );
};

export default Navbar;
