import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Plus, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { supabase } from '../supabaseClient';
import { naira } from '../data/data';

export function ProductCard({ product: p, liked = false, onToggleLike, index = 0 }) {
  const { addToCart } = useCart();
  const [bad, setBad] = useState(false);
  const href = `/product/${p.id}`;
  const sold = p.stock === 0;
  const needsOptions = (p.sizes?.length || 0) > 0 || (p.colors?.length || 0) > 1;

  // Magazine layout: stagger every second card in a row
  const isStaggered = index % 2 !== 0;

  return (
    <article className={`group relative ${isStaggered ? 'md:mt-16' : ''}`}>
      <div className="relative">
        <Link to={href} className="block overflow-hidden bg-sand">
          <div className={`relative ${sold ? 'opacity-60' : ''} aspect-[4/5]`}>
            {p.image && !bad
              ? <img src={p.image} alt={p.name} loading="lazy" onError={() => setBad(true)} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
              : <div className="grid h-full w-full place-items-center text-stone/40"><ShoppingBag strokeWidth={1} size={56} /></div>
            }
          </div>
        </Link>
        
        {p.is_new && (
          <span className="absolute left-2 top-4 -rotate-90 origin-top-left text-[9px] font-semibold uppercase tracking-[0.2em] text-espresso/60">
            Just arrived
          </span>
        )}

        <button 
          aria-label="Save item" 
          aria-pressed={liked} 
          onClick={(e) => { e.preventDefault(); onToggleLike?.(p); }} 
          className={`absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full transition active:scale-90 ${liked ? 'bg-cream text-clay' : 'bg-cream/50 text-espresso hover:bg-cream'}`}
        >
          <Heart size={15} className={liked ? 'fill-clay' : ''} />
        </button>
        
        {!sold && (
          <div className="absolute bottom-0 left-0 right-0 translate-y-full bg-espresso/90 p-3 text-center text-cream backdrop-blur transition-transform duration-300 group-hover:translate-y-0">
            {needsOptions ? (
              <Link to={href} className="block text-[10px] font-semibold uppercase tracking-[0.16em]">Choose Options</Link>
            ) : (
              <button onClick={(e) => { e.preventDefault(); addToCart(p); }} className="flex w-full items-center justify-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em]">
                <Plus size={14} /> Quick Add
              </button>
            )}
          </div>
        )}
      </div>
      
      <div className="mt-4">
        <Link to={href} className="block font-display text-xl leading-tight tracking-[-0.02em] transition-colors group-hover:text-clay">
          {p.name}
        </Link>
        <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-stone">
          {naira(p.price)}
        </p>
      </div>
    </article>
  );
}

export default function ProductGrid({ searchQuery = '' }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [likedIds, setLikedIds] = useState([]); 

  useEffect(() => {
    supabase.from('products').select('*').order('created_at', { ascending: false }).then(({ data, error }) => {
      if (!error && data) setProducts(data);
      setLoading(false);
    });

    const saved = JSON.parse(localStorage.getItem('wishlist') || '[]');
    setLikedIds(saved.map(item => item.id));
  }, []);

  const toggleLike = (product) => {
    let saved = JSON.parse(localStorage.getItem('wishlist') || '[]');
    if (likedIds.includes(product.id)) {
      saved = saved.filter(item => item.id !== product.id);
      setLikedIds(prev => prev.filter(id => id !== product.id));
    } else {
      saved.push(product);
      setLikedIds(prev => [...prev, product.id]);
    }
    localStorage.setItem('wishlist', JSON.stringify(saved));
    window.dispatchEvent(new Event('wishlistUpdated'));
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Grid layout: 2 columns on mobile, 4 on desktop
  const grid = "grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-4 md:gap-x-6 md:gap-y-8";
  
  return (
    <section className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-24">
      <div className="mb-10 flex flex-col items-start justify-between gap-4 border-b border-espresso/20 pb-6 md:mb-16 md:flex-row md:items-end">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-clay">
            {searchQuery ? 'Search Results' : 'The Edit'}
          </p>
          <h2 className="mt-2 font-display text-4xl leading-none tracking-[-0.04em] md:text-6xl">
            {searchQuery ? `"${searchQuery}"` : 'New Arrivals'}
          </h2>
        </div>
        {!searchQuery && <Link to="/" className="link-u text-[10px] font-semibold uppercase tracking-[0.2em]">View all pieces</Link>}
      </div>
      
      {loading ? (
        <div className={grid}>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse">
              <div className="aspect-[4/5] bg-sand" /> 
              <div className="mt-4 h-4 w-3/4 bg-sand" /> 
              <div className="mt-2 h-3 w-1/3 bg-sand" />
            </div>
          ))}
        </div>
      ) : filteredProducts.length ? (
        <div className={grid}>
          {filteredProducts.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} liked={likedIds.includes(p.id)} onToggleLike={toggleLike} />
          ))}
        </div>
      ) : (
        <p className="mt-10 font-display text-2xl italic text-stone">No pieces found matching "{searchQuery}".</p>
      )}
    </section>
  );
}