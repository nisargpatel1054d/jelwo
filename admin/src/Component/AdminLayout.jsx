import React, { useEffect } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import Header from './Header'
import Sidebar from './Sidebar'
import './Admin.css'
import { isAdminAuthenticated } from "../utils/adminAuth";
const Adminlayout = () => {
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAdminAuthenticated()) {
      navigate("/", { replace: true });
    }
  }, [navigate]);

  if (!isAdminAuthenticated()) {
    return null;
  }

  return (
    <div className="admin-layout">
        <Sidebar />
        <Header />
        <main className="content ">
          <Outlet /> 
        </main>
      </div>
  )
}

export default Adminlayout
