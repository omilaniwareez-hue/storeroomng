import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function About() {
  return (
    <div className="min-h-screen bg-cream py-12 px-5 md:px-8 font-sans">
      <div className="max-w-3xl mx-auto">
        <Link to="/" className="inline-flex items-center gap-2 link-u text-[11px] font-semibold uppercase tracking-[0.16em] text-espresso mb-10">
          <ArrowLeft size={14} /> Back to Store
        </Link>
        
        <h1 className="text-5xl md:text-7xl text-espresso leading-[0.9] tracking-[-0.04em] mb-12">
          The Storeroom <br/><em className="italic text-clay">Story.</em>
        </h1>

        <div className="space-y-8 text-lg text-stone leading-relaxed border-t border-espresso/20 pt-10">
          <p>
            StoreroomNG was born from a simple idea: that premium, high-quality fashion and lifestyle products should be accessible and affordable for everyone.
          </p>
          <p>
            We started as a small curation of bags, shoes, and accessories. Today, we have grown into a full lifestyle brand, offering everything from vintage shirts and jewelry to home accessories and premium fabrics.
          </p>
          <p>
            Our mission is simple: we source the best products, ensure they meet our strict quality standards, and deliver them to your doorstep at prices that make sense. We believe that looking good and feeling good shouldn't break the bank.
          </p>
          <p>
            Whether you are shopping for a special occasion, upgrading your wardrobe, or looking for that perfect gift, StoreroomNG is your trusted partner.
          </p>
        </div>

        <div className="mt-16 border-t border-espresso/20 pt-10">
          <Link to="/" className="btn inline-block">Explore the Collection</Link>
        </div>
      </div>
    </div>
  );
}