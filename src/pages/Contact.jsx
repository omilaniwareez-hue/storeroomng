import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { WA } from '../data/data';

export default function Contact() {
  const faqs = [
    { q: "How long does delivery take?", a: "Delivery within Lagos takes 24-48 hours. Outside Lagos takes 48-96 hours once dispatched." },
    { q: "Can I return an item?", a: "Yes, we accept returns within 7 days of delivery if the item is unused and in its original packaging." },
    { q: "Do you offer wholesale pricing?", a: "Absolutely! We offer bulk discounts for retailers. Visit our Wholesale page to make an inquiry." },
    { q: "How do I track my order?", a: "Click 'Track Order' in the menu and enter your Order ID and phone number." }
  ];

  return (
    <div className="min-h-screen bg-cream py-12 px-5 md:px-8 font-sans">
      <div className="max-w-4xl mx-auto">
        <Link to="/" className="inline-flex items-center gap-2 link-u text-[11px] font-semibold uppercase tracking-[0.16em] text-espresso mb-10">
          <ArrowLeft size={14} /> Back to Store
        </Link>
        
        <h1 className="text-5xl md:text-7xl text-espresso leading-[0.9] tracking-[-0.04em] mb-12">
          Contact & <br/><em className="italic text-clay">Help.</em>
        </h1>

        <div className="grid md:grid-cols-3 gap-6 mb-16 border-t border-espresso/20 pt-10">
          <a href={`https://wa.me/${WA}`} target="_blank" rel="noreferrer" className="border border-espresso/20 p-6 hover:bg-white transition-colors group">
            <h3 className="font-display text-xl text-espresso mb-2 group-hover:text-clay">WhatsApp</h3>
            <p className="text-sm text-stone">Chat with us instantly</p>
          </a>
          <a href="mailto:hello@storeroomng.com" className="border border-espresso/20 p-6 hover:bg-white transition-colors group">
            <h3 className="font-display text-xl text-espresso mb-2 group-hover:text-clay">Email</h3>
            <p className="text-sm text-stone">hello@storeroomng.com</p>
          </a>
          <a href="https://instagram.com/storeroomng" target="_blank" rel="noreferrer" className="border border-espresso/20 p-6 hover:bg-white transition-colors group">
            <h3 className="font-display text-xl text-espresso mb-2 group-hover:text-clay">Instagram</h3>
            <p className="text-sm text-stone">@storeroomng</p>
          </a>
        </div>

        <div>
          <h2 className="text-3xl text-espresso mb-8">Frequently Asked Questions</h2>
          <div className="space-y-6">
            {faqs.map((faq, i) => (
              <div key={i} className="border-b border-espresso/10 pb-6">
                <h3 className="font-display text-xl text-espresso mb-3">{faq.q}</h3>
                <p className="text-stone text-sm leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}