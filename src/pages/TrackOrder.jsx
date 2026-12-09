import { useState } from 'react';
import { supabase } from '../supabaseClient';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function TrackOrder() {
  const [orderId, setOrderId] = useState('');
  const [phone, setPhone] = useState('');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleTrack = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setOrder(null); 

    // 1. Strip out EVERYTHING except letters and numbers from the ID
    const cleanId = orderId.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();

    // 2. Strip out EVERYTHING except numbers from the phone number
    const cleanPhone = phone.replace(/\D/g, '');

    // Fetch by ID only
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .ilike('order_ref', `%${cleanId}%`);

    if (error) {
      console.error(error);
      setError('Something went wrong. Please try again.');
    } else if (!data || data.length === 0) {
      setError('Order not found. Please check your Order ID.');
    } else {
      // Manually check the phone number ignoring all spaces and hidden characters
      const foundOrder = data[0];
      const dbPhone = (foundOrder.phone || '').replace(/\D/g, '');
      
      if (dbPhone !== cleanPhone) {
        setError('Order found, but the phone number does not match.');
      } else {
        setOrder(foundOrder);
      }
    }
    setLoading(false);
  };

  const formatNaira = (amount) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(amount);

  return (
    <div className="min-h-screen bg-cream py-12 px-5 md:px-8 font-sans">
      <div className="max-w-2xl mx-auto">
        <Link to="/" className="inline-flex items-center gap-2 link-u text-[11px] font-semibold uppercase tracking-[0.16em] text-espresso mb-8">
          <ArrowLeft size={14} /> Back to Store
        </Link>
        
        <h1 className="text-4xl md:text-6xl text-espresso mb-10 border-b border-espresso/20 pb-6">Track Order</h1>

        <form onSubmit={handleTrack} className="space-y-6 mb-12">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-espresso mb-2">Order ID</label>
              <input required type="text" placeholder="e.g. SR-84920" value={orderId} onChange={e => setOrderId(e.target.value)} className="w-full border-b border-espresso/30 bg-transparent py-2 text-base text-espresso outline-none focus:border-espresso uppercase" />
            </div>
            <div>
              <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-espresso mb-2">Phone Number</label>
              <input required type="tel" placeholder="Used at checkout" value={phone} onChange={e => setPhone(e.target.value)} className="w-full border-b border-espresso/30 bg-transparent py-2 text-base text-espresso outline-none focus:border-espresso" />
            </div>
          </div>
          <button disabled={loading} type="submit" className="btn w-full py-4 mt-2">
            {loading ? 'Searching...' : 'Find My Order'}
          </button>
        </form>
        
        {error && <p className="text-clay text-sm mb-8 text-center font-medium border-l-2 border-clay pl-3 text-left">{error}</p>}

        {order && (
          <div className="bg-white border border-espresso/10 p-8">
            <div className="flex justify-between items-start mb-6 border-b border-espresso/10 pb-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-stone mb-1">Order ID</p>
                <p className="font-display text-2xl text-espresso">{order.order_ref}</p>
              </div>
              <div className="px-3 py-1 border border-espresso/20 text-[10px] font-semibold uppercase tracking-[0.16em] text-espresso">
                {order.status}
              </div>
            </div>
            <div className="mb-6">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-stone mb-2">Customer Details</p>
              <p className="font-medium text-espresso">{order.customer_name}</p>
              <p className="text-stone text-sm">{order.phone}</p>
            </div>
            <div className="mb-6">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-stone mb-2">Items</p>
              <ul className="space-y-2">
                {order.items.map((item, i) => (
                  <li key={i} className="flex justify-between text-sm border-b border-espresso/5 pb-2 text-stone">
                    <span>{item.name}</span>
                    <span className="font-medium text-espresso">{formatNaira(item.price)}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex justify-between items-center border-t border-espresso/20 pt-4">
              <span className="font-display text-xl text-espresso">Total</span>
              <span className="font-display text-2xl text-clay">{formatNaira(order.total_price)}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}