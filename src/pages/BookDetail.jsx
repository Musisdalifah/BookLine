
import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShoppingBag, ArrowLeft } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const money = (n) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(n || 0);

export default function BookDetail() {
  const { id } = useParams();

  const [book, setBook] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewMessage, setReviewMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { add } = useCart();
  const { user } = useAuth();

  // Mengambil data ulasan yang sudah disetujui
  const loadReviews = async () => {
    const { data, error } = await supabase
      .from('reviews')
      .select('*')
      .eq('book_id', id)
      .eq('is_approved', true)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Gagal mengambil ulasan:', error);
      setReviewMessage('Gagal memuat ulasan: ' + error.message);
      return;
    }

    console.log('Data ulasan:', data);
    setReviews(data || []);
  };

  // Mengambil detail buku dan ulasan
  useEffect(() => {
    if (!supabase) return;

    const loadBook = async () => {
      const { data, error } = await supabase
        .from('books')
        .select('*,categories(name)')
        .eq('id', id)
        .single();

      if (error) {
        console.error('Gagal mengambil buku:', error);
        return;
      }

      setBook(data);
    };

    loadBook();
    loadReviews();
  }, [id]);

  // Mengirim ulasan baru
  const submitReview = async (e) => {
    e.preventDefault();

    if (!user) {
      setReviewMessage('Silakan login terlebih dahulu.');
      return;
    }

    if (!comment.trim()) {
      setReviewMessage('Ulasan tidak boleh kosong.');
      return;
    }

    setSubmitting(true);
    setReviewMessage('');

    try {
      const { error } = await supabase
        .from('reviews')
        .insert({
          user_id: user.id,
          book_id: id,
          rating: Number(rating),
          comment: comment.trim(),
        });

      if (error) {
        console.error('Gagal mengirim ulasan:', error);
        setReviewMessage(error.message);
        return;
      }

      // Memuat ulang ulasan setelah berhasil dikirim
      await loadReviews();

      setComment('');
      setRating(5);
      setReviewMessage(
        'Ulasan berhasil dikirim dan langsung ditampilkan!'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!book) {
    return (
      <main className="container page-section">
        <div className="page-loader">
          Memuat detail buku...
        </div>
      </main>
    );
  }

  return (
    <main className="container page-section">

      <Link to="/books" className="back-link">
        <ArrowLeft size={16} />
        Kembali ke koleksi
      </Link>

      {/* DETAIL BUKU */}
      <div className="detail-grid">
        <div className="detail-cover">
          <img
            src={
              book.cover_url ||
              'https://placehold.co/420x560/173c32/f3ead8?text=BookLine'
            }
            alt={book.title}
          />
        </div>

        <div className="detail-copy">
          <span className="eyebrow">
            {book.categories?.name || 'BOOKLINE COLLECTION'}
          </span>

          <h1>{book.title}</h1>

          <p className="detail-author">
            oleh {book.author}
          </p>

          <h2 className="detail-price">
            {money(book.price)}
          </h2>

          <p>
            {book.description ||
              'Belum ada deskripsi untuk buku ini.'}
          </p>

          <div className="stock-line">
            {book.stock > 0
              ? `Tersedia · ${book.stock} stok`
              : 'Stok habis'}
          </div>

          <button
            className="btn btn-dark"
            disabled={book.stock < 1}
            onClick={() => add(book)}
          >
            <ShoppingBag size={17} />
            Tambahkan ke keranjang
          </button>

          <div className="detail-meta">
            <span>ISBN: {book.isbn || '-'}</span>
            <span>Penerbit: {book.publisher || '-'}</span>
            <span>Tahun: {book.published_year || '-'}</span>
          </div>
        </div>
      </div>

      {/* ULASAN PEMBACA */}
      <section className="reviews-section">
        <h2>Ulasan pembaca</h2>

        {reviews.length > 0 ? (
          reviews.map((r) => (
            <article className="review-card" key={r.id}>
              <div className="stars">
                {'★'.repeat(r.rating)}
                <span>
                  {'☆'.repeat(5 - r.rating)}
                </span>
              </div>

              <p>{r.comment}</p>

              <b>Pembaca</b>
            </article>
          ))
        ) : (
          <p className="muted">
            Belum ada ulasan untuk buku ini.
          </p>
        )}

        {/* FORM ULASAN */}
        {user && (
          <form
            className="form-card review-form"
            onSubmit={submitReview}
          >
            <h2>Tulis ulasanmu</h2>

            <label>
              Rating

              <select
                value={rating}
                onChange={(e) =>
                  setRating(Number(e.target.value))
                }
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {n} bintang
                  </option>
                ))}
              </select>
            </label>

            <label>
              Ceritakan pengalamanmu

              <textarea
                rows="3"
                minLength="3"
                maxLength="1000"
                required
                value={comment}
                onChange={(e) =>
                  setComment(e.target.value)
                }
                placeholder="Apa yang kamu suka dari buku ini?"
              />
            </label>

            <button
              className="btn btn-dark"
              type="submit"
              disabled={submitting}
            >
              {submitting ? 'Mengirim...' : 'Kirim ulasan'}
            </button>

            {reviewMessage && (
              <p className="muted">
                {reviewMessage}
              </p>
            )}
          </form>
        )}
      </section>
    </main>
  );
}
