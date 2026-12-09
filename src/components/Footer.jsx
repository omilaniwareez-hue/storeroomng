import { useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../supabaseClient';

export default function Footer() {
  const [done, setDone] = useState(false);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    const email = new FormData(e.target).get('email');
    if (supabase) {
      await supabase.from('subscribers').insert({ email });
    }
    setDone(true);
  };

  // Changed text-stone to text-espresso for high contrast
  const linkStyle = "link-u text-[11.5px] font-semibold uppercase tracking-[0.16em] text-espresso hover:text-clay transition-colors";

  return (
    <footer className="border-t border-espresso/20 bg-cream px-5 pb-12 pt-16 md:px-8">
      <div className="mx-auto max-w-7xl grid gap-12 md:grid-cols-[1.5fr_1fr_1fr_1.5fr]">
        
        {/* Brand & Newsletter */}
        <div className="md:col-span-1">
          <Link to="/" className="font-display text-3xl tracking-[-0.04em] text-espresso">
            Storeroom<span className="align-super font-sans text-[10px] font-semibold tracking-[0.2em] text-clay ml-1">NG</span>
          </Link>
          <p className="mt-6 text-sm text-espresso max-w-xs leading-relaxed">
            Handpicked style, delivered nationwide.
          </p>
        </div>

        {/* Shop Links */}
        <nav className="flex flex-col gap-4" aria-label="Shop links">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-clay mb-2">Shop</p>
          <Link to="/" className={linkStyle}>All Pieces</Link>
          <Link to="/factory-deals" className={linkStyle}>Factory deals</Link>
          <Link to="/wholesale" className={linkStyle}>Wholesale</Link>
          <Link to="/track" className={linkStyle}>Track order</Link>
        </nav>

        {/* Company Links */}
        <nav className="flex flex-col gap-4" aria-label="Company links">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-clay mb-2">Company</p>
          <Link to="/about" className={linkStyle}>Our Story</Link>
          <Link to="/delivery" className={linkStyle}>Delivery</Link>
          <Link to="/contact" className={linkStyle}>Help & FAQ</Link>
          <Link to="/policies" className={linkStyle}>Policies</Link>
        </nav>

        {/* Newsletter */}
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-clay mb-4">The List</p>
          <p className="text-sm text-espresso mb-4">New arrivals and deals, first.</p>
          {done ? (
            <p className="text-sm font-semibold text-espresso">Thank you, you're in.</p>
          ) : (
            <form onSubmit={handleSubscribe} className="flex border-b border-espresso pb-2">
              <input 
                required 
                name="email" 
                type="email" 
                placeholder="Your email" 
                className="w-full bg-transparent text-sm text-espresso outline-none placeholder:text-espresso/50" 
              />
              <button type="submit" className="text-[11.5px] font-semibold uppercase tracking-[0.16em] text-clay hover:text-espresso transition-colors">Join</button>
            </form>
          )}
        </div>
      </div>
      
      <div className="mx-auto mt-16 max-w-7xl flex flex-col md:flex-row justify-between items-center gap-4 border-t border-espresso/20 pt-6">
        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-espresso">
          © {new Date().getFullYear()} StoreroomNG
        </p>
        <div className="flex gap-6">
          <a href="https://instagram.com/storeroomng" target="_blank" rel="noreferrer" className={linkStyle}>Instagram</a>
          <a href="https://facebook.com/storeroomng" target="_blank" rel="noreferrer" className={linkStyle}>Facebook</a>
        </div>
      </div>
    </footer>
  );
}