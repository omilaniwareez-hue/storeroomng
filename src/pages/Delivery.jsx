import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function Delivery() {
  return (
    <div className="min-h-screen bg-cream py-12 px-5 md:px-8 font-sans">
      <div className="max-w-3xl mx-auto">
        <Link to="/" className="inline-flex items-center gap-2 link-u text-[11px] font-semibold uppercase tracking-[0.16em] text-espresso mb-10">
          <ArrowLeft size={14} /> Back to Store
        </Link>
        
        <h1 className="text-5xl md:text-7xl text-espresso leading-[0.9] tracking-[-0.04em] mb-12">
          Delivery <br/><em className="italic text-clay">Information.</em>
        </h1>

        <div className="space-y-8 text-lg text-stone leading-relaxed border-t border-espresso/20 pt-10">
          <p>We process and dispatch all orders within 24 hours of payment confirmation.</p>
          
          <div>
            <h2 className="text-2xl text-espresso mb-4">Timelines</h2>
            <ul className="list-disc pl-5 space-y-2">
              <li><strong>Within Lagos:</strong> 24 – 48 hours after dispatch.</li>
              <li><strong>Outside Lagos:</strong> 48 – 96 hours after dispatch.</li>
            </ul>
          </div>
          
          <div>
            <h2 className="text-2xl text-espresso mb-4">Fees</h2>
            <p>Fees are based on your location and order size. You will be informed of the exact fee via WhatsApp before payment.</p>
          </div>
          
          <div>
            <h2 className="text-2xl text-espresso mb-4">Tracking</h2>
            <p>Once dispatched, track your order on the <Link to="/track" className="link-u text-clay font-semibold">Track Order</Link> page.</p>
          </div>
        </div>
      </div>
    </div>
  );
}