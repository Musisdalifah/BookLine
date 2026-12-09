import React from "react";
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ShoppingBag, UserRound, Menu, X, LogOut, LayoutDashboard } from 'lucide-react';
import { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import Logo from './Logo';
export default function Navbar() {
  const [open,setOpen]=useState(false); const {count}=useCart(); const {user,profile,signOut}=useAuth(); const navigate=useNavigate();
  const links=[['Beranda','/'],['Koleksi Buku','/books'],['Tentang','/#about']];
  const logout=async()=>{await signOut();setOpen(false);navigate('/')};
  return <header className="navbar"><div className="nav-inner container"><Link to="/" className="logo-link"><Logo/></Link>
    <nav className={`nav-links ${open?'show':''}`}>{links.map(([label,to])=><NavLink key={label} to={to} onClick={()=>setOpen(false)}>{label}</NavLink>)}
      {user && <NavLink to="/orders" onClick={()=>setOpen(false)}>Pesanan Saya</NavLink>}
      {profile?.role==='admin' && <NavLink to="/admin" onClick={()=>setOpen(false)}><LayoutDashboard size={16}/> Admin</NavLink>}
    </nav>
    <div className="nav-actions"><Link className="icon-link cart-link" to="/cart" aria-label="Keranjang"><ShoppingBag size={19}/>{count>0&&<b>{count}</b>}</Link>
      {user?<button className="icon-link" onClick={logout} title="Keluar"><LogOut size={18}/></button>:<Link className="icon-link" to="/login" title="Masuk"><UserRound size={19}/></Link>}
      <button className="menu-toggle" onClick={()=>setOpen(!open)} aria-label="Menu">{open?<X/>:<Menu/>}</button>
    </div></div></header>;
}
