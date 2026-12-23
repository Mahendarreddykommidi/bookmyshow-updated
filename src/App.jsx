import React from "react";
import Home from "./pages/Home";
import { Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Moviedetails from "./pages/Moviedetails";
import Theatres from "./pages/Theatres";
import Seatlayout from "./pages/Seatlayout";
import { Toaster } from "react-hot-toast";
import MyBookings from "./pages/MyBookings";
import SignIn from "./pages/SignIn";
import Payment from "./pages/Payment";
import ProtectedRoute from "./components/ProtectedRoute";

const App = () => {
  return (
    <>
      <div className="min-h-screen flex flex-col bg-[#090A0F] text-zinc-100 selection:bg-rose-600 selection:text-white">
        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              background: "#141722",
              color: "#F4F4F6",
              border: "1px solid rgba(255,255,255,0.1)",
              fontSize: "14px",
            },
          }}
        />
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/signin" element={<SignIn initialMode="signin" />} />
          <Route path="/signup" element={<SignIn initialMode="signup" />} />
          <Route path="/movies/:id" element={<Moviedetails />} />
          <Route path="/theatres/:id" element={<Theatres />} />
          <Route path="/seatlayout/:movieId/:theatreId/:showtimeId" element={<Seatlayout />} />
          <Route
            path="/payment/:movieId"
            element={
              <ProtectedRoute>
                <Payment />
              </ProtectedRoute>
            }
          />
          <Route
            path="/mybookings"
            element={
              <ProtectedRoute>
                <MyBookings />
              </ProtectedRoute>
            }
          />
          <Route
            path="/mybookings/:id"
            element={
              <ProtectedRoute>
                <MyBookings />
              </ProtectedRoute>
            }
          />
        </Routes>
        <Footer />
      </div>
    </>
  );
};

export default App;
