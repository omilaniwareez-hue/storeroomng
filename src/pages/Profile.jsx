import { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function Profile() {
  const [user, setUser] = useState(null);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) navigate('/customer-login');
      else if (session.user.user_metadata.role === 'admin') navigate('/'); // Block admins
      else {
        setUser(session.user);
        setFullName(session.user.user_metadata.full_name || '');
        setEmail(session.user.email || '');
      }
    });
  }, [navigate]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');

    const updates = {};
    if (email !== user.email) updates.email = email;
    if (password) updates.password = password;

    if (Object.keys(updates).length > 0) {
      const { error } = await supabase.auth.updateUser(updates);
      if (error) { setError(error.message); setLoading(false); return; }
    }

    const { error: metaError } = await supabase.auth.updateUser({ data: { full_name: fullName } });
    if (metaError) setError(metaError.message);
    else { setMessage('Profile updated successfully!'); setPassword(''); }
    setLoading(false);
  };

  if (!user) return <div className="p-20 text-center font-display text-2xl">Loading...</div>;

  return (
    <div className="min-h-screen bg-cream py-12 px-5 md:px-8 font-sans">
      <div className="max-w-md mx-auto">
        <Link to="/" className="inline-flex items-center gap-2 link-u text-[11px] font-semibold uppercase tracking-[0.16em] text-espresso mb-8">
          <ArrowLeft size={14} /> Back to Store
        </Link>
        
        <h1 className="text-5xl font-display text-espresso mb-10 tracking-[-0.04em]">My Profile</h1>
        
        {error && <div className="p-3 mb-6 bg-clay/10 text-clay text-sm border-l-2 border-clay">{error}</div>}
        {message && <div className="p-3 mb-6 bg-sage/10 text-sage text-sm border-l-2 border-sage">{message}</div>}
        
        <form onSubmit={handleUpdate} className="space-y-6">
          <div>
            <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-espresso mb-2">Full Name</label>
            <input type="text" value={fullName} onChange={e => setFullName(e.target.value)} className="w-full border-b border-espresso/30 bg-transparent py-2 text-base text-espresso outline-none focus:border-espresso" />
          </div>
          <div>
            <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-espresso mb-2">Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full border-b border-espresso/30 bg-transparent py-2 text-base text-espresso outline-none focus:border-espresso" />
          </div>
          <div>
            <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-espresso mb-2">New Password</label>
            <input type="password" placeholder="Leave blank to keep current" value={password} onChange={e => setPassword(e.target.value)} className="w-full border-b border-espresso/30 bg-transparent py-2 text-base text-espresso outline-none focus:border-espresso" />
          </div>
          <button disabled={loading} type="submit" className="btn w-full py-4 mt-4">
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
        
        <div className="mt-12 text-center">
          <Link to="/my-orders" className="link-u text-[11px] font-semibold uppercase tracking-[0.16em] text-espresso">View My Orders →</Link>
        </div>
      </div>
    </div>
  );
}