import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { CartProvider } from './context/CartContext'
import App from './App.jsx'
import Admin from './pages/Admin.jsx'
import Login from './pages/Login.jsx'
import TrackOrder from './pages/TrackOrder.jsx'
import Wholesale from './pages/Wholesale.jsx'
import FactoryDeals from './pages/FactoryDeals.jsx'
import SignUp from './pages/SignUp.jsx'
import CustomerLogin from './pages/CustomerLogin.jsx'
import MyOrders from './pages/MyOrders.jsx'
import ProductDetails from './pages/ProductDetails.jsx'
import UpdatePassword from './pages/UpdatePassword.jsx'
import Profile from './pages/Profile.jsx'
import About from './pages/About.jsx'
import Contact from './pages/Contact.jsx'
import Policies from './pages/Policies.jsx'
import Delivery from './pages/Delivery.jsx'
import Wishlist from './pages/Wishlist.jsx'
import AdminGate from './components/AdminGate.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <CartProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<App />} />
          <Route path="/login" element={<Login />} />
          <Route path="/admin" element={<AdminGate><Admin /></AdminGate>} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/customer-login" element={<CustomerLogin />} />
          <Route path="/track" element={<TrackOrder />} />
          <Route path="/wholesale" element={<Wholesale />} />
          <Route path="/factory-deals" element={<FactoryDeals />} />
          <Route path="/my-orders" element={<MyOrders />} />
          <Route path="/product/:id" element={<ProductDetails />} />
          <Route path="/update-password" element={<UpdatePassword />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/policies" element={<Policies />} />
          <Route path="/delivery" element={<Delivery />} />
          <Route path="/wishlist" element={<Wishlist />} />
        </Routes>
      </BrowserRouter>
    </CartProvider>
  </React.StrictMode>,
)