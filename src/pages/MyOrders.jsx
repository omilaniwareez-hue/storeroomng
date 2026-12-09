import { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { Link, useNavigate } from 'react-router-dom';
import { naira } from '../data/data';
import { ArrowLeft } from 'lucide-react';

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user?.user_metadata?.role === 'admin') {
        navigate('/'); // Block admins from viewing customer orders
        return;
      }

      if (session) {
        setUser(session.user);
        supabase.from('orders').select('*').eq('user_id', session.user.id).order('created_at', { ascending: false }).then(({ data }) => {
          if (data) setOrders(data);
          setLoading(false);
        });
      } else {
        const localOrders = JSON.parse(localStorage.getItem('guest_orders') || '[]');
        setOrders(localOrders);
        setLoading(false);
      }
    });
  }, [navigate]);

  if (loading) return <div className="p-20 text-center font-display text-2xl">Loading...</div>;

  return (
    <div className="min-h-screen bg-cream py-12 px-5 md:px-8 font-sans">
      <div className="max-w-4xl mx-auto">
        <Link to="/" className="inline-flex items-center gap-2 link-u text-[11px] font-semibold uppercase tracking-[0.16em] text-espresso mb-8">
          <ArrowLeft size={14} /> Back to Store
        </Link>
        
        <h1 className="text-4xl md:text-6xl text-espresso mb-10 border-b border-espresso/20 pb-6">
          {user ? `Welcome, ${user.user_metadata.full_name?.split(' ')[0]}` : 'Guest Orders'}
        </h1>
        
        {!user && (
          <div className="border border-espresso/20 p-5 mb-8 flex flex-col md:flex-row justify-between items-center text-sm gap-4">
            <p className="text-espresso font-medium">Want to save your order history permanently?</p>
            <Link to="/customer-login" className="btn py-2 px-6">Log In</Link>
          </div>
        )}

        {orders.length === 0 ? <p className="text-stone italic">You have no orders yet.</p> : (
          <div className="space-y-6">
            {orders.map((order) => (
              <div key={order.order_ref} className="bg-white p-6 md:p-8 border border-espresso/10">
                <div className="flex flex-col md:flex-row justify-between items-start mb-6 border-b border-espresso/10 pb-4 gap-4">
                  <div>
                    <p className="font-display text-2xl text-espresso">Order {order.order_ref}</p>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-stone mt-2">{new Date(order.created_at).toLocaleDateString()}</p>
                  </div>
                  <span className="px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] border border-espresso/20 text-espresso">
                    {order.status}
                  </span>
                </div>
                <ul className="space-y-2 text-sm text-stone mb-4">
                  {order.items.map((item, i) => <li key={i} className="flex justify-between border-b border-espresso/5 pb-2"><span>{item.name}</span><span>{naira(item.price)}</span></li>)}
                </ul>
                <p className="font-display text-xl text-espresso pt-4">Total: {naira(order.total_price)}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}