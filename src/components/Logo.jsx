import React from "react";
export default function Logo({ light = false }) {
  return <span className={`brand ${light ? 'brand-light' : ''}`} aria-label="BookLine">
    B<span className="glasses-oo"><svg viewBox="0 0 54 25" role="img" aria-label="dua lensa kacamata"><path d="M2 5 Q2 2 6 2 H21 Q25 2 25 7 L23 17 Q22 22 16 22 H9 Q4 22 3 17 Z M29 7 Q29 2 33 2 H48 Q52 2 52 5 L51 17 Q50 22 45 22 H38 Q32 22 31 17 Z" fill="none" stroke="currentColor" strokeWidth="2.8"/><path d="M25 8 Q27 5 29 8" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round"/></svg></span>kLine<span className="brand-dot">.</span>
  </span>;
}
