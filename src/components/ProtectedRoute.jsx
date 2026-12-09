import React from "react";
import { Navigate } from 'react-router-dom'; import { useAuth } from '../context/AuthContext';
export default function ProtectedRoute({children,admin=false}){const {user,profile,loading}=useAuth();if(loading)return <div className="page-loader">Menyiapkan BookLine...</div>;if(!user)return <Navigate to="/login" replace/>;if(admin&&profile?.role!=='admin')return <Navigate to="/" replace/>;return children;}
