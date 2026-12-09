import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { useCart } from '../context/CartContext';
import { naira } from '../data/data';
import { ShoppingBag, Star, ArrowLeft } from 'lucide-react';

export default function ProductDetails() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [reviewName, setReviewName] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { fetchProductAndReviews(); }, [id]);

  const fetchProductAndReviews = async () => {
    setLoading(true);
    const { data: pData } = await supabase.from('products').select('*').eq('id', id).single();
    if (pData) setProduct(pData);
    const { data: rData } = await supabase.from('reviews').select('*').eq('product_id', id).order('created_at', { ascending: false });
    if (rData) setReviews(rData);
    setLoading(false);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const { error } = await supabase.from('reviews').insert([{ product_id: id, user_name: reviewName, rating: Number(rating), comment }]);
    if (!error) { setReviewName(''); setComment(''); setRating(5); fetchProductAndReviews(); }
    else alert("Error submitting review");
    setSubmitting(false);
  };

  if (loading) return <div className="p-20 text-center font-display text-2xl">Loading...</div>;
  if (!product) return <div className="p-20 text-center font-display text-2xl">Product not found</div>;

  return (
    <div className="min-h-screen bg-cream py-12 px-5 md:px-8 font-sans">
      <div className="max-w-7xl mx-auto">
        
        <Link to="/" className="inline-flex items-center gap-2 link-u text-[11px] font-semibold uppercase tracking-[0.16em] text-espresso mb-8">
          <ArrowLeft size={14} /> Back to Store
        </Link>

        <div className="grid md:grid-cols-2 gap-10 md:gap-16 bg-cream">
          
          {/* Image */}
          <div className="overflow-hidden bg-sand aspect-[4/5] relative">
            <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
            {product.is_new && (
              <span className="absolute left-3 top-4 -rotate-90 origin-top-left text-[9px] font-semibold uppercase tracking-[0.2em] text-espresso/60">Just arrived</span>
            )}
          </div>

          {/* Details */}
          <div className="flex flex-col justify-center">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-clay mb-3">{product.category}</p>
            <h1 className="text-4xl md:text-6xl text-espresso leading-[0.9] tracking-[-0.04em] mb-6">{product.name}</h1>
            <p className="font-display text-2xl text-espresso mb-8">{naira(product.price)}</p>
            
            <p className="text-stone leading-relaxed mb-8 border-t border-espresso/10 pt-6">{product.description}</p>

            {product.sizes && product.sizes.length > 0 && (
              <div className="mb-6">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-espresso mb-3">Sizes</p>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map(s => <span key={s} className="border border-espresso/20 px-4 py-2 text-sm">{s}</span>)}
                </div>
              </div>
            )}
            
            {product.colors && product.colors.length > 0 && (
              <div className="mb-8">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-espresso mb-3">Colors</p>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map(c => <span key={c} className="border border-espresso/20 px-4 py-2 text-sm">{c}</span>)}
                </div>
              </div>
            )}

            <button onClick={() => addToCart(product)} className="btn w-full py-4 text-base mt-4">
              <ShoppingBag size={18} /> Add to Bag
            </button>
          </div>
        </div>

        {/* Reviews Section */}
        <div className="mt-24 border-t border-espresso/20 pt-16">
          <h2 className="text-4xl text-espresso mb-10">Customer Reviews</h2>
          
          <div className="grid md:grid-cols-2 gap-12">
            <div className="space-y-6">
              {reviews.length === 0 ? <p className="text-stone italic">No reviews yet. Be the first!</p> : reviews.map(r => (
                <div key={r.id} className="border-b border-espresso/10 pb-4">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="font-semibold text-sm text-espresso">{r.user_name}</span>
                    <div className="flex text-clay">{[...Array(r.rating)].map((_, i) => <Star key={i} size={12} fill="currentColor" />)}</div>
                  </div>
                  <p className="text-stone text-sm">{r.comment}</p>
                </div>
              ))}
            </div>

            <form onSubmit={handleReviewSubmit} className="bg-white p-6 md:p-8 border border-espresso/10">
              <h3 className="text-2xl mb-6 text-espresso">Leave a Review</h3>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <input required type="text" placeholder="Your Name" value={reviewName} onChange={e => setReviewName(e.target.value)} className="w-full border-b border-espresso/20 bg-transparent py-2 text-sm outline-none focus:border-espresso" />
                <select value={rating} onChange={e => setRating(e.target.value)} className="w-full border-b border-espresso/20 bg-transparent py-2 text-sm outline-none focus:border-espresso">
                  <option value="5">5 Stars</option><option value="4">4 Stars</option><option value="3">3 Stars</option><option value="2">2 Stars</option><option value="1">1 Star</option>
                </select>
              </div>
              <textarea required rows="3" placeholder="Your thoughts..." value={comment} onChange={e => setComment(e.target.value)} className="w-full border-b border-espresso/20 bg-transparent py-2 text-sm outline-none focus:border-espresso mb-6"></textarea>
              <button disabled={submitting} className="btn w-full py-3">{submitting ? 'Submitting...' : 'Submit Review'}</button>
            </form>
          </div>
        </div>

      </div>
    </div>
  );
}