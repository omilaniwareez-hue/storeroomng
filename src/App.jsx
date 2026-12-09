import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import ProductGrid from './components/ProductGrid';
import CartDrawer from './components/CartDrawer';
import Footer from './components/Footer';
import { MessageCircle } from 'lucide-react';
import { WA } from './data/data';

export default function App() {
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setSearchQuery(params.get('q') || '');
  }, [location.search]);

  return (
    <div className="min-h-screen bg-brand-bg font-sans selection:bg-brand-green selection:text-white flex flex-col">
      <Navbar />
      
      <main className="flex-grow">
        {/* Hide Hero when searching to show results immediately */}
        {!searchQuery && <Hero />}
        
        <ProductGrid searchQuery={searchQuery} />
      </main>
      
      <Footer />
      <CartDrawer />
      
      <a href={`https://wa.me/${WA}`} target="_blank" rel="noreferrer" className="fixed bottom-20 right-4 z-30 grid h-12 w-12 place-items-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:scale-105 md:bottom-6 md:right-6 md:h-14 md:w-14">
        <MessageCircle size={24} />
      </a>
    </div>
  );
}