import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { WA } from '../data/data';

export default function Wholesale() {
  const [formData, setFormData] = useState({ name: '', businessName: '', phone: '', email: '', details: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    let message = `Hello StoreroomNG! I have a Wholesale/Bulk inquiry:%0A%0A`;
    message += `*Name:* ${formData.name}%0A*Business:* ${formData.businessName}%0A*Phone:* ${formData.phone}%0A*Email:* ${formData.email}%0A%0A*Order details:*%0A${formData.details}`;
    window.open(`https://wa.me/${WA}?text=${message}`, '_blank');
  };

  return (
    <div className="min-h-screen bg-cream py-12 px-5 md:px-8 font-sans">
      <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-12 items-start">
        <div className="pt-10">
          <Link to="/" className="inline-flex items-center gap-2 link-u text-[11px] font-semibold uppercase tracking-[0.16em] text-espresso mb-10">
            <ArrowLeft size={14} /> Back to Store
          </Link>
          <h1 className="text-5xl md:text-7xl text-espresso leading-[0.9] tracking-[-0.04em] mb-6">
            Wholesale & <br/><em className="italic text-clay">Bulk.</em>
          </h1>
          <p className="text-lg text-stone mb-8 leading-relaxed max-w-md">
            Are you a retailer or reseller? We offer special discounted rates for bulk purchases. Stock up on our premium bags, shoes, or fabrics.
          </p>
          <ul className="space-y-3 text-stone text-sm font-medium border-t border-espresso/20 pt-6">
            <li>✓ Competitive wholesale pricing</li>
            <li>✓ Fast delivery nationwide</li>
            <li>✓ Dedicated support for business partners</li>
          </ul>
        </div>

        <div className="border border-espresso/20 p-6 md:p-8 bg-white">
          <h2 className="text-2xl font-display text-espresso mb-6">Request a Quote</h2>
          <form onSubmit={handleSubmit} className="space-y-5">
            <input required type="text" placeholder="Your Name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full border-b border-espresso/30 bg-transparent py-2 text-sm text-espresso outline-none focus:border-espresso" />
            <input required type="text" placeholder="Business Name" value={formData.businessName} onChange={e => setFormData({...formData, businessName: e.target.value})} className="w-full border-b border-espresso/30 bg-transparent py-2 text-sm text-espresso outline-none focus:border-espresso" />
            <div className="grid grid-cols-2 gap-4">
              <input required type="tel" placeholder="Phone" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full border-b border-espresso/30 bg-transparent py-2 text-sm text-espresso outline-none focus:border-espresso" />
              <input required type="email" placeholder="Email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full border-b border-espresso/30 bg-transparent py-2 text-sm text-espresso outline-none focus:border-espresso" />
            </div>
            <textarea required rows="3" placeholder="What do you want to order?" value={formData.details} onChange={e => setFormData({...formData, details: e.target.value})} className="w-full border-b border-espresso/30 bg-transparent py-2 text-sm text-espresso outline-none focus:border-espresso"></textarea>
            <button type="submit" className="btn w-full py-3">Send Inquiry</button>
          </form>
        </div>
      </div>
    </div>
  );
}