import React from "react";
import { motion } from 'framer-motion'; import { Link } from 'react-router-dom'; import { ShoppingBag, Star } from 'lucide-react'; import { useCart } from '../context/CartContext';
const money=n=>new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(n||0);
export default function BookCard({book,index=0}){const {add}=useCart();return <motion.article className="book-card" initial={{opacity:0,y:22}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.15}} transition={{delay:index*.055,duration:.45}} whileHover={{y:-7}}>
  <Link to={`/books/${book.id}`} className="book-cover-wrap"><img src={book.cover_url||'https://placehold.co/420x560/173c32/f3ead8?text=BookLine'} alt={`Sampul ${book.title}`} className="book-cover"/><span className="cover-shade"/><span className="book-tag">{book.categories?.name||'Pilihan'}</span></Link>
  <div className="book-info"><p className="book-author">{book.author||'BookLine Collection'}</p><Link to={`/books/${book.id}`} className="book-title">{book.title}</Link><div className="book-bottom"><strong>{money(book.price)}</strong><button className="add-mini" onClick={()=>add(book)} disabled={book.stock<1} aria-label="Tambah ke keranjang"><ShoppingBag size={16}/></button></div></div>
</motion.article>}
