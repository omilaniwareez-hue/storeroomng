import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { useCart } from '../context/CartContext';
import { naira } from '../data/data';
import { ArrowLeft, Clock, Plus } from 'lucide-react';

export default function FactoryDeals() {
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();

  useEffect(() => {
    supabase.from('products').select('*').not('deadline', 'is', null).order('deadline', { ascending: true }).then(({ data }) => {
      if (data) setDeals(data);
      setLoading(false);
    });
  }, []);

  const getDaysLeft = (deadline) => {
    const diff = new Date(deadline) - new Date();
    if (diff < 0) return "Closed";
    return `${Math.ceil(diff / (1000 * 60 * 60 * 24))} days left`;
  };

  return (
    <div className="min-h-screen bg-cream py-12 px-5 md:px-8 font-sans">
      <div className="max-w-7xl mx-auto">
        <Link to="/" className="inline-flex items-center gap-2 link-u text-[11px] font-semibold uppercase tracking-[0.16em] text-espresso mb-10">
          <ArrowLeft size={14} /> Back to Store
        </Link>
        
        <div className="mb-12 border-b border-espresso/20 pb-8">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-clay mb-2">Pre-order Campaigns</p>
          <h1 className="text-5xl md:text-7xl text-espresso leading-[0.9] tracking-[-0.04em]">
            China Factory <br/><em className="italic text-clay">Deals.</em>
          </h1>
        </div>

        {loading ? <p className="text-stone">Loading deals...</p> : deals.length === 0 ? <p className="text-stone italic">No active factory deals right now.</p> : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {deals.map(product => (
              <div key={product.id} className="group relative">
                <div className="relative overflow-hidden bg-sand aspect-[4/5]">
                  <img src={product.image} alt={product.name} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                  <div className="absolute top-3 right-3 bg-espresso text-cream px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] flex items-center gap-1.5">
                    <Clock size={12} /> {getDaysLeft(product.deadline)}
                  </div>
                </div>
                
                <div className="mt-4 flex justify-between items-start">
                  <div>
                    <Link to={`/product/${product.id}`} className="font-display text-xl text-espresso block leading-tight group-hover:text-clay transition-colors">
                      {product.name}
                    </Link>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-stone mt-1">{naira(product.price)}</p>
                  </div>
                  <button onClick={() => addToCart(product)} className="grid h-8 w-8 place-items-center bg-white border border-espresso/10 text-espresso hover:bg-espresso hover:text-cream transition-colors">
                    <Plus size={16} />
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