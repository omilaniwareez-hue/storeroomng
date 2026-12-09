import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function BackToStore() {
  return (
    <Link to="/" className="inline-flex items-center gap-2 text-brand-muted hover:text-brand-primary font-semibold transition mb-6">
      <ArrowLeft size={18} /> Back to Store
    </Link>
  );
}