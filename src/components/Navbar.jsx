import { Search, Menu } from 'lucide-react';
import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const Navbar = () => {
  const cities = ['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Hyderabad', 'Kolkata', 'Pune', 'Ahmedabad'];
  const [selectedCity, setSelectedCity] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");

  return (
    <div className='sticky top-0 z-40 flex items-center justify-between gap-4 md:gap-8 py-3.5 px-6 md:px-16 lg:px-24 border-b border-white/[0.08] bg-[#0B0D14]/90 backdrop-blur-xl relative'>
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
      <div className="max-w-lg w-full px-3 py-1.5 items-center rounded-xl border border-white/[0.1] bg-white/[0.05] focus-within:border-rose-500/60 focus-within:bg-white/[0.08] transition-colors duration-200 max-sm:hidden flex">
        <input
          type="search"
          value={searchValue}
          onChange={e => setSearchValue(e.target.value)}
          placeholder="Search for movies, theatres..."
          className="w-full border-0 outline-none rounded-lg px-3 py-1.5 bg-transparent text-sm text-zinc-100 placeholder-zinc-400"
        />
        <button className="ml-2 p-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white transition-colors duration-200 flex items-center justify-center shrink-0 cursor-pointer">
          <Search size={18} />
        </button>
      </div>

      {/* Mobile menu and search toggles */}
      <div className="flex items-center gap-2 md:hidden">
        <button
          className="p-2.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-zinc-200 border border-white/[0.08] transition-colors"
          onClick={() => setMobileSearchOpen((prev) => !prev)}
        >
          <Search size={20} />
        </button>
        <button
          className="p-2.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-zinc-200 border border-white/[0.08] transition-colors"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
        >
          <Menu size={22} />
        </button>
      </div>

      {/* Desktop City Dropdown & Sign In */}
      <div className="items-center max-sm:hidden flex gap-3 shrink-0">
        <div className="relative">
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
        <button className='bg-rose-600 hover:bg-rose-500 px-5 py-2 text-sm font-medium text-white rounded-lg transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer capitalize'>sign in</button>
      </div>

      {/* Mobile Searchbar */}
      {mobileSearchOpen && (
        <div className="absolute top-0 left-0 w-full bg-[#0B0D14] border-b border-white/[0.1] shadow-2xl px-4 py-3 flex items-center z-50 md:hidden">
          <input
            type="search"
            value={searchValue}
            onChange={e => setSearchValue(e.target.value)}
            placeholder="Search for movies, theatres..."
            className="w-full border border-white/[0.1] outline-none rounded-lg px-4 py-2 bg-white/[0.06] focus:border-rose-500/60 transition text-sm text-zinc-100 placeholder-zinc-400"
          />
          <button className="ml-2 p-2.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white transition flex items-center justify-center shrink-0">
            <Search size={18} />
          </button>
        </div>
      )}

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="absolute top-full right-0 w-full bg-[#0E1017] border-b border-white/[0.1] shadow-2xl z-50 flex flex-col gap-3 p-4 md:hidden">
          {/* Mobile Searchbar inside menu */}
          <div className="flex items-center mb-1">
            <input
              type="search"
              value={searchValue}
              onChange={e => setSearchValue(e.target.value)}
              placeholder="Search for movies, theatres..."
              className="w-full border border-white/[0.1] outline-none rounded-lg px-4 py-2.5 bg-white/[0.06] focus:border-rose-500/60 transition text-sm text-zinc-100 placeholder-zinc-400"
            />
            <button className="ml-2 p-2.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white transition flex items-center justify-center shrink-0">
              <Search size={18} />
            </button>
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
          <button className='bg-rose-600 hover:bg-rose-500 px-6 py-2.5 text-sm font-medium text-white rounded-lg w-full capitalize transition-colors'>sign in</button>
        </div>
      )}
    </div>
  );
};

export default Navbar;