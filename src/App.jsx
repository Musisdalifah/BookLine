
import React, { useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/Home";
import Books from "./pages/Books";
import BookDetail from "./pages/BookDetail";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Orders from "./pages/Orders";
import Admin from "./pages/Admin";
import { Login, Register } from "./pages/Auth";

import {
  isSupabaseConfigured,
  testSupabaseConnection
} from "./lib/supabase";

import "./styles.css";

function ConfigNotice() {
  return !isSupabaseConfigured ? (
    <div className="config-notice">
      Supabase belum dikonfigurasi. Isi file <b>.env</b> mengikuti{" "}
      <b>.env.example</b>, lalu jalankan ulang server.
    </div>
  ) : null;
}

export default function App() {
  useEffect(() => {
    testSupabaseConnection();
  }, []);

  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <ConfigNotice />

          <Navbar />

          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/books" element={<Books />} />
            <Route path="/books/:id" element={<BookDetail />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            <Route
              path="/checkout"
              element={
                <ProtectedRoute>
                  <Checkout />
                </ProtectedRoute>
              }
            />

            <Route
              path="/orders"
              element={
                <ProtectedRoute>
                  <Orders />
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin"
              element={
                <ProtectedRoute admin>
                  <Admin />
                </ProtectedRoute>
              }
            />

            <Route
              path="*"
              element={
                <main className="container page-section">
                  <h1>Halaman tidak ditemukan.</h1>
                </main>
              }
            />
          </Routes>

          <Footer />
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
