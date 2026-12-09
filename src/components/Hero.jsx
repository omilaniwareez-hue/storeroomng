import { useState } from 'react';
import { Link } from 'react-router-dom';

function Photo({ src, alt, tone, className = '' }) {
  const [bad, setBad] = useState(false);
  return (
    <div className={`relative overflow-hidden ${tone} ${className}`}>
      {src && !bad && <img src={src} alt={alt} onError={() => setBad(true)} className="absolute inset-0 h-full w-full object-cover" />}
    </div>
  );
}

function Stamp() {
  return (
    <div className="relative h-full w-full">
      <svg viewBox="0 0 120 120" className="spin-slow absolute inset-0 h-full w-full" aria-hidden="true">
        <defs><path id="stamp-ring" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" /></defs>
        <text fontSize="9" fontWeight="600" fill="currentColor">
          <textPath href="#stamp-ring" textLength="272" lengthAdjust="spacing">LAGOS IN 24 TO 48 HOURS · NATIONWIDE · </textPath>
        </text>
      </svg>
      <span className="absolute inset-0 grid place-items-center font-display text-3xl italic text-cream">NG</span>
    </div>
  );
}

export default function Hero() {
  return (
    <section className="mx-auto max-w-7xl px-5 pb-20 pt-5 md:px-8 md:pb-28 md:pt-8">
      
      {/* Masthead strip */}
      <div className="flex items-center justify-between border-y border-espresso py-2 text-[10.5px] font-semibold uppercase tracking-[0.22em]">
        <span>Vol. 04</span>
        <span className="hidden md:inline">The Harmattan Edit</span>
        <span>Dec 2026</span>
      </div>

      <div className="mt-12 grid gap-y-14 md:grid-cols-12 md:gap-x-8">
        
        {/* Left Text */}
        <div className="md:col-span-6 md:pt-4 flex flex-col justify-center">
          <h1 className="rise text-[clamp(3.2rem,10vw,7.5rem)] leading-[0.88] tracking-[-0.05em]">
            Handpicked style, <br/>
            <em className="font-normal italic text-clay">made to be loved.</em>
          </h1>
          
          <div className="rise mt-8 max-w-md" style={{ '--d': '.15s' }}>
            <p className="text-[17px] leading-relaxed text-stone">
              Carefully sourced bags, sneakers, fashion and fabrics, at prices that make sense.
            </p>
            <div className="mt-8 flex flex-col items-start gap-5 sm:flex-row sm:items-center">
              <Link to="/" className="btn">Shop the edit</Link>
              <Link to="/factory-deals" className="link-u text-[11.5px] font-semibold uppercase tracking-[0.16em]">Factory deals</Link>
            </div>
          </div>
        </div>

        {/* Right Images / Collage */}
        <div className="rise relative md:col-span-6 md:mt-10" style={{ '--d': '.2s' }}>
          <Photo src="/hero/cover.jpg" alt="Main" tone="bg-[#D9C7B3]" className="aspect-[4/5] w-full md:aspect-[3/4] ml-auto max-w-[400px]" />
          
          <Photo src="/hero/detail.jpg" alt="Detail" tone="bg-sage" className="absolute bottom-10 left-0 aspect-square w-[45%] border-[7px] border-cream md:-left-12" />
          
          <div className="absolute right-4 top-8 grid h-24 w-24 rounded-full bg-sage p-2 text-cream md:h-32 md:w-32">
            <Stamp />
          </div>
        </div>

      </div>
    </section>
  );
}