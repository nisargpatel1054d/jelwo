import React from 'react'
import {Outlet} from 'react-router-dom'
import Navbar from './Navbar';
import Footer  from './Footer';
import AIChatWidget from './AIChatWidget';

const Layout = () => {
  return (
    <div>
      <Navbar/>
      <Outlet/>
      <AIChatWidget />
      <Footer/>
    </div>
  )
}

export default Layout
