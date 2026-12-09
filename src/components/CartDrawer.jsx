import { useState, useEffect } from 'react';
import { X, MessageCircle, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { supabase } from '../supabaseClient';
import { WA, naira } from '../data/data';

export default function CartDrawer() {
  const { cart, removeFromCart, isCartOpen, setIsCartOpen } = useCart();
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);

  const [discountCode, setDiscountCode] = useState('');
  const [discountPct, setDiscountPct] = useState(0);
  const [discountMsg, setDiscountMsg] = useState('');

  const cartSubtotal = cart.reduce((total, item) => total + item.price, 0);
  const discountAmount = Math.round((cartSubtotal * discountPct) / 100);
  const cartTotal = cartSubtotal - discountAmount;

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setUser(session.user);
        setName(session.user.user_metadata.full_name || '');
        setEmail(session.user.email || '');
      }
    });
  }, [isCartOpen]);

  const applyDiscount = async () => {
    setDiscountMsg('');
    if (!discountCode) return;
    
    const { data, error } = await supabase
      .from('discounts')
      .select('*')
      .eq('code', discountCode.toUpperCase().trim())
      .eq('active', true)
      .single();

    if (data) {
      setDiscountPct(data.percentage);
      setDiscountMsg(`Success! ${data.percentage}% off applied.`);
    } else {
      setDiscountPct(0);
      setDiscountMsg('Invalid or expired code.');
    }
  };

  const checkoutWhatsApp = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return;
    
    setLoading(true);
    const shortId = "SR-" + Math.floor(10000 + Math.random() * 90000);

    const orderData = {
      customer_name: name,
      customer_email: email,
      phone: phone,
      items: cart, 
      total_price: cartTotal,
      status: 'Pending',
      order_ref: shortId,
      user_id: user ? user.id : null
    };

    const { error } = await supabase.from('orders').insert([orderData]);

    if (error) {
      alert("Error saving order: " + error.message);
      setLoading(false);
      return;
    }

    let message = `Hello StoreroomNG! New Order from ${name} (${phone}):%0A%0A`;
    message += `*Order ID:* ${shortId}%0A%0A`; 
    cart.forEach((item, index) => {
      message += `${index + 1}. ${item.name} - ${naira(item.price)}%0A`;
    });
    if (discountPct > 0) {
      message += `%0ASubtotal: ${naira(cartSubtotal)}%0ADiscount (${discountCode.toUpperCase()}): -${naira(discountAmount)}%0A`;
    }
    message += `%0A*Total: ${naira(cartTotal)}*%0A%0APlease let me know how to proceed with payment.`;

    // iOS Safari Friendly way to open WhatsApp
    const waUrl = `https://wa.me/${WA}?text=${message}`;
    const link = document.createElement('a');
    link.href = waUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setLoading(false);
    setIsCartOpen(false);
  };

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-espresso/40 backdrop-blur-sm" onClick={() => setIsCartOpen(false)}></div>
      
      <div className="relative w-full max-w-md bg-cream h-full shadow-2xl flex flex-col animate-slide-in">
        
        <div className="flex items-center justify-between p-6 border-b border-espresso/10">
          <h2 className="font-display text-2xl tracking-[-0.03em] text-espresso flex items-center gap-2">
            Your Bag <span className="text-clay">({cart.length})</span>
          </h2>
          <button onClick={() => setIsCartOpen(false)} className="text-stone hover:text-espresso transition"><X size={24} /></button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {cart.length === 0 ? (
            <div className="text-center mt-20">
              <ShoppingBag size={48} className="mx-auto text-stone/30 mb-4" />
              <p className="text-stone font-medium">Your bag is empty.</p>
            </div>
          ) : (
            cart.map((item, index) => (
              <div key={index} className="flex gap-4 border-b border-espresso/5 pb-4">
                <img src={item.image} alt={item.name} className="w-20 h-24 object-cover bg-sand" />
                <div className="flex-1">
                  <h4 className="font-display text-lg text-espresso">{item.name}</h4>
                  <p className="text-stone text-sm mt-1">{naira(item.price)}</p>
                  <button onClick={() => removeFromCart(index)} className="link-u text-[10px] font-semibold uppercase tracking-[0.16em] text-clay mt-2">Remove</button>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <form onSubmit={checkoutWhatsApp} className="p-6 border-t border-espresso/10 bg-cream">
            
            {/* Discount Code */}
            <div className="flex gap-2 mb-6 border-b border-espresso/20 pb-2">
              <input 
                type="text" 
                placeholder="Discount code" 
                value={discountCode} 
                onChange={e => setDiscountCode(e.target.value)} 
                className="w-full bg-transparent text-sm text-espresso outline-none placeholder:text-stone/60 uppercase" 
              />
              <button type="button" onClick={applyDiscount} className="text-[10px] font-semibold uppercase tracking-[0.16em] text-espresso hover:text-clay">Apply</button>
            </div>
            {discountMsg && <p className={`text-xs font-bold mb-4 ${discountPct > 0 ? 'text-sage' : 'text-clay'}`}>{discountMsg}</p>}

            <div className="space-y-4 mb-6">
              <input required type="text" placeholder="Full Name" value={name} onChange={e => setName(e.target.value)} className="w-full border-b border-espresso/20 bg-transparent py-2 text-sm outline-none focus:border-espresso placeholder:text-stone/60" />
              <input required type="email" placeholder="Email Address" value={email} onChange={e => setEmail(e.target.value)} className="w-full border-b border-espresso/20 bg-transparent py-2 text-sm outline-none focus:border-espresso placeholder:text-stone/60" />
              <input required type="tel" placeholder="Phone Number (WhatsApp)" value={phone} onChange={e => setPhone(e.target.value)} className="w-full border-b border-espresso/20 bg-transparent py-2 text-sm outline-none focus:border-espresso placeholder:text-stone/60" />
            </div>

            <div className="space-y-2 mb-6 border-t border-espresso/10 pt-4 text-espresso">
              <div className="flex justify-between text-sm text-stone">
                <span>Subtotal</span>
                <span>{naira(cartSubtotal)}</span>
              </div>
              {discountPct > 0 && (
                <div className="flex justify-between text-sm text-sage font-medium">
                  <span>Discount ({discountPct}%)</span>
                  <span>-{naira(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between font-display text-xl pt-2">
                <span>Total</span>
                <span>{naira(cartTotal)}</span>
              </div>
            </div>
            
            <button disabled={loading} type="submit" className="btn w-full py-4">
              <MessageCircle size={18} />
              {loading ? 'Processing...' : 'Checkout via WhatsApp'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}