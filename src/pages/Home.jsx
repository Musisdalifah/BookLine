
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  Sparkles,
  ShieldCheck
} from "lucide-react";
import { motion } from "framer-motion";
import { supabase } from "../lib/supabase";
import BookCard from "../components/BookCard";

export default function Home() {
  const [books, setBooks] = useState([]);
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    if (!supabase) return;

    const fetchHomeData = async () => {
      // Mengambil buku aktif
      const { data: bookData, error: bookError } = await supabase
        .from("books")
        .select("*, categories(name)")
        .eq("is_active", true)
        .order("created_at", { ascending: false })
        .limit(4);

      if (bookError) {
        console.error("Gagal mengambil buku:", bookError.message);
      } else {
        setBooks(bookData || []);
      }

      // Mengambil review yang sudah disetujui
      const { data: reviewData, error: reviewError } = await supabase
        .from("reviews")
        .select("id, rating, comment, created_at, books(title)")
        .eq("is_approved", true)
        .order("created_at", { ascending: false })
        .limit(3);

      if (reviewError) {
        console.error("Gagal mengambil review:", reviewError.message);
      } else {
        setReviews(reviewData || []);
      }
    };

    fetchHomeData();
  }, []);

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <motion.div
            className="hero-copy"
            initial={{ opacity: 0, x: -28 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7 }}
          >
            <span className="eyebrow">
              <Sparkles size={14} /> YOUR LITTLE WORLD BETWEEN PAGES
            </span>

            <h1>
              Find your
              <br />
              <em>next chapter.</em>
            </h1>

            <p>
              Setiap buku menyimpan dunia. Temukan cerita,
              pengetahuan, dan inspirasi yang menunggu untuk kamu buka.
            </p>

            <div className="hero-actions">
              <Link className="btn btn-gold" to="/books">
                Jelajahi Koleksi <ArrowRight size={17} />
              </Link>

              <Link className="text-link" to="/#about">
                Kenali BookLine
              </Link>
            </div>

            <div className="hero-trust">
              <span>
                <BookOpen /> Koleksi pilihan
              </span>
              <span>
                <ShieldCheck /> Belanja nyaman
              </span>
            </div>
          </motion.div>

          <motion.div
            className="hero-art"
            initial={{ opacity: 0, scale: 0.92, rotate: 2 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 0.8, delay: 0.15 }}
          >
            <div className="hero-orbit orbit-one" />
            <div className="hero-orbit orbit-two" />

            <img
              src="https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=700&auto=format&fit=crop&q=85"
              alt="Buku terbuka"
            />

            <div className="floating-note">
              A good book
              <br />
              <b>changes everything.</b>
            </div>

            <span className="art-spark">✳</span>
          </motion.div>
        </div>

        <div className="hero-bottom container">
          <span>READ MORE. FEEL MORE.</span>
          <span>SCROLL TO DISCOVER ↓</span>
        </div>
      </section>

      <section className="section container">
        <div className="section-heading">
          <div>
            <span className="eyebrow">CURATED FOR YOU</span>
            <h2>
              Temukan bacaan <em>favoritmu.</em>
            </h2>
          </div>

          <Link to="/books" className="text-link">
            Lihat semua buku <ArrowRight size={16} />
          </Link>
        </div>

        {books.length > 0 ? (
          <div className="book-grid">
            {books.map((b, i) => (
              <BookCard key={b.id} book={b} index={i} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <BookOpen size={30} />
            <h3>Koleksi sedang disiapkan</h3>
            <p>Admin dapat menambahkan buku melalui dashboard.</p>
            <Link className="btn btn-outline" to="/books">
              Lihat katalog
            </Link>
          </div>
        )}
      </section>

      <section id="about" className="about-section">
        <div className="container about-grid">
          <div className="about-visual">
            <img
              src="https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=900&auto=format&fit=crop&q=85"
              alt="Rak buku perpustakaan"
            />
          </div>

          <div>
            <span className="eyebrow">THE BOOKLINE STORY</span>

            <h2>
              More than books.
              <br />
              <em>A feeling.</em>
            </h2>

            <p>
              BookLine hadir untuk mendekatkan pembaca dengan cerita
              dan ide yang berarti. Dari halaman pertama hingga
              kalimat terakhir, selalu ada sesuatu yang bisa ditemukan.
            </p>

            <div className="about-stat">
              <strong>01</strong>
              <span>
                Tempat kecil untuk rasa ingin tahu yang besar.
              </span>
            </div>

            <Link to="/books" className="btn btn-dark">
              Mulai menjelajah <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {reviews.length > 0 && (
        <section className="section container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">KIND WORDS</span>
              <h2>
                Cerita dari <em>pembaca.</em>
              </h2>
            </div>
          </div>

          <div className="review-grid">
            {reviews.map((r) => (
              <article className="review-card" key={r.id}>
                <div className="stars">
                  {"★".repeat(r.rating)}
                  <span>{"☆".repeat(5 - r.rating)}</span>
                </div>

                <p>“{r.comment}”</p>
                <b>Pembaca BookLine</b>
                <small>{r.books?.title || "Buku BookLine"}</small>
              </article>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
