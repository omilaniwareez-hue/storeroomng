import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function Policies() {
  return (
    <div className="min-h-screen bg-cream py-12 px-5 md:px-8 font-sans">
      <div className="max-w-3xl mx-auto">
        <Link to="/" className="inline-flex items-center gap-2 link-u text-[11px] font-semibold uppercase tracking-[0.16em] text-espresso mb-10">
          <ArrowLeft size={14} /> Back to Store
        </Link>
        
        <h1 className="text-5xl md:text-7xl text-espresso leading-[0.9] tracking-[-0.04em] mb-12">
          Store <br/><em className="italic text-clay">Policies.</em>
        </h1>

        <div className="space-y-10 text-sm text-stone leading-relaxed border-t border-espresso/20 pt-10">
          <section>
            <h2 className="text-2xl text-espresso mb-3">Privacy Policy</h2>
            <p>We only collect the information necessary to process your order. We do not sell or share your personal information. Your data is securely stored and used solely to improve your shopping experience.</p>
          </section>
          
          <section>
            <h2 className="text-2xl text-espresso mb-3">Terms & Conditions</h2>
            <p>By using our website, you agree to our terms. All prices are in Nigerian Naira. We reserve the right to refuse or cancel any order for reasons including product availability, pricing errors, or suspected fraud.</p>
          </section>
          
          <section>
            <h2 className="text-2xl text-espresso mb-3">Return & Refund Policy</h2>
            <p className="mb-3">You may return your item within <strong>7 days</strong> of delivery if it is unused, in its original packaging, and accompanied by proof of purchase.</p>
            <p>Perfumes, jewelry, and fabrics are non-returnable. Refunds are processed within 5-7 business days after inspection.</p>
          </section>
        </div>
      </div>
    </div>
  );
}