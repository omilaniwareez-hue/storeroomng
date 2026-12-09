import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, ArrowLeft, Heart } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { naira } from '../data/data';

export default function Wishlist() {
  const [wishlist, setWishlist] = useState([]);
  const { addToCart } = useCart();

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('wishlist') || '[]');
    setWishlist(saved);
  }, []);

  const removeFromWishlist = (id) => {
    const updated = wishlist.filter(item => item.id !== id);
    setWishlist(updated);
    localStorage.setItem('wishlist', JSON.stringify(updated));
    window.dispatchEvent(new Event('wishlistUpdated'));
  };

  return (
    <div className="min-h-screen bg-cream py-12 px-5 md:px-8 font-sans">
      <div className="max-w-7xl mx-auto">
        <Link to="/" className="inline-flex items-center gap-2 link-u text-[11px] font-semibold uppercase tracking-[0.16em] text-espresso mb-8">
          <ArrowLeft size={14} /> Back to Store
        </Link>
        
        <h1 className="text-4xl md:text-6xl text-espresso mb-10 border-b border-espresso/20 pb-6">Saved Items</h1>

        {wishlist.length === 0 ? (
          <div className="text-center py-20 bg-white border border-espresso/10">
            <Heart size={48} className="mx-auto text-stone/30 mb-4" />
            <p className="text-stone text-lg mb-6 italic font-display">You haven't saved any pieces yet.</p>
            <Link to="/" className="btn">Start Shopping</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {wishlist.map((product) => (
              <div key={product.id} className="group relative bg-white p-4 border border-espresso/10">
                <Link to={`/product/${product.id}`} className="block overflow-hidden bg-sand mb-4">
                  <div className="aspect-[4/5]">
                    <img src={product.image} alt={product.name} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                  </div>
                </Link>
                <Link to={`/product/${product.id}`} className="block font-display text-xl text-espresso truncate">{product.name}</Link>
                <p className="text-[11px] font-semibold tracking-[0.1em] text-stone mt-1 mb-4">{naira(product.price)}</p>
                
                <div className="flex gap-2">
                  <button onClick={() => addToCart(product)} className="btn flex-1 py-2 text-[10px]">
                    <ShoppingBag size={14} /> Add to Bag
                  </button>
                  <button onClick={() => removeFromWishlist(product.id)} className="border border-espresso/20 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-espresso hover:border-clay hover:text-clay transition-colors">
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}