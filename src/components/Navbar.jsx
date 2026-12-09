import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { supabase } from '../supabaseClient';

const LEFT = [['Shop', '/'], ['Factory deals', '/factory-deals'], ['Wholesale', '/wholesale']];
const MENU = [
  ...LEFT, 
  ['Track order', '/track'], 
  ['Saved', '/wishlist'], 
  ['Account', '/customer-login'],
  ['Delivery', '/delivery'], 
  ['About', '/about'], 
  ['Help', '/contact']
];
const caps = 'text-[11.5px] font-semibold uppercase tracking-[0.16em]';

export default function Navbar() {
  const { cart, setIsCartOpen } = useCart();
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  
  // Wishlist state
  const [wishCount, setWishCount] = useState(0);

  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const [q, setQ] = useState('');
  const [bar, setBar] = useState({ scrolled: false, hidden: false });

  // Auth Listener
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => setSession(session));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => subscription.unsubscribe();
  }, []);

  // Instant Wishlist Counter Listener
  useEffect(() => {
    const updateWishCount = () => {
      const saved = JSON.parse(localStorage.getItem('wishlist') || '[]');
      setWishCount(saved.length);
    };
    
    updateWishCount(); // Check on load
    window.addEventListener('wishlistUpdated', updateWishCount); // Listen for clicks on the heart
    return () => window.removeEventListener('wishlistUpdated', updateWishCount);
  }, []);

  // Scroll listener
  useEffect(() => {
    let last = window.scrollY, tick = false;
    const onScroll = () => {
      if (tick) return;
      tick = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        setBar(p => ({ scrolled: y > 8, hidden: y > 200 ? (y > last + 6 ? true : y < last - 6 ? false : p.hidden) : false }));
        last = y; tick = false;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Escape key listener for menu/search
  useEffect(() => {
    if (!menu && !search) return;
    const esc = (e) => { if (e.key === 'Escape') { setMenu(false); setSearch(false); } };
    window.addEventListener('keydown', esc);
    document.body.style.overflow = menu ? 'hidden' : '';
    return () => { window.removeEventListener('keydown', esc); document.body.style.overflow = ''; };
  }, [menu, search]);

  const submit = (e) => { 
    e.preventDefault(); 
    if(q.trim()) navigate(`/?q=${encodeURIComponent(q.trim())}`);
    setSearch(false); 
  };

  const navLink = ({ isActive }) => `link-u ${caps} ${isActive ? 'text-clay' : ''}`;

  return (
    <>
      <header className={`sticky top-0 z-40 bg-cream/90 backdrop-blur-md transition-transform duration-500 ease-soft ${bar.hidden && !menu && !search ? '-translate-y-full' : ''} ${bar.scrolled ? 'border-b border-espresso/10' : 'border-b border-transparent'}`}>
        <div className="mx-auto grid h-16 max-w-7xl grid-cols-[1fr_auto_1fr] items-center px-5 md:h-20 md:px-8">
          
          <nav aria-label="Primary" className="hidden gap-8 md:flex">
            {LEFT.map(([name, to]) => <NavLink key={to} to={to} className={navLink}>{name}</NavLink>)}
          </nav>

          <button className={`${caps} justify-self-start md:hidden`} onClick={() => setMenu(true)}>Menu</button>

          <Link to="/" aria-label="StoreroomNG home" className="justify-self-center font-display text-[26px] leading-none tracking-[-0.045em] md:text-[34px]">
            Storeroom<span className="ml-0.5 align-super font-sans text-[9px] font-semibold tracking-[0.2em] text-clay">NG</span>
          </Link>

          <div className="flex items-center justify-end gap-5 md:gap-8">
            <button className={`link-u ${caps}`} onClick={() => setSearch(!search)}>Search</button>
            
            {/* WISHLIST LINK WITH BADGE */}
            <Link to="/wishlist" className={`link-u ${caps} hidden md:inline`}>
              Saved {wishCount > 0 && <span className="text-clay ml-1">({wishCount})</span>}
            </Link>
            
            <Link to={session ? "/profile" : "/customer-login"} className={`link-u ${caps} hidden md:inline`}>Account</Link>
            
            {/* CART BUTTON WITH BADGE */}
            <button className={`link-u ${caps}`} onClick={() => setIsCartOpen(true)}>
              Bag {cart.length > 0 && <span className="text-clay ml-1">({cart.length})</span>}
            </button>
          </div>
        </div>

        {search && (
          <form onSubmit={submit} role="search" className="border-t border-espresso/10">
            <div className="mx-auto flex max-w-7xl items-center gap-6 px-5 py-4 md:px-8 md:py-6">
              <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search the storeroom" className="w-full bg-transparent font-display text-2xl tracking-[-0.03em] outline-none placeholder:text-stone/60 md:text-4xl" />
              <button type="submit" className={`${caps} text-clay`}>Go</button>
            </div>
          </form>
        )}
      </header>

      {/* Mobile Full-Screen Menu */}
      {menu && (
        <div className="fixed inset-0 z-50 flex flex-col bg-espresso px-5 pb-8 pt-5 text-cream">
          <div className="flex items-center justify-between">
            <span className="font-display text-2xl tracking-[-0.045em]">Storeroom</span>
            <button className={caps} onClick={() => setMenu(false)}>Close</button>
          </div>
          <nav className="mt-10 flex flex-1 flex-col justify-center gap-1">
            {MENU.map(([name, to], i) => (
              <Link 
                key={to} 
                to={to} 
                onClick={() => setMenu(false)} 
                style={{ '--d': `${0.05 * i}s` }}
                className="rise font-display text-[44px] leading-[1.1] tracking-[-0.04em] transition-colors hover:text-clay flex items-center justify-between"
              >
                {name}
                {/* Show count in mobile menu too */}
                {name === 'Saved' && wishCount > 0 && <span className="text-2xl text-clay">({wishCount})</span>}
              </Link>
            ))}
          </nav>
          <p className="text-xs text-cream/50">Lagos delivery in 24 to 48 hours</p>
        </div>
      )}
    </>
  );
}